import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Model, ObjectId } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Products, Product } from '../../libs/dto/product/product';
import { Direction, Message } from '../../libs/enums/common.enum';
import {
	AllProductInquiry,
	OrdinaryInquiry,
	ProductInput,
	ProductInquiry,
} from '../../libs/dto/product/product.input';
import { MemberService } from '../member/member.service';
import { ViewService } from '../view/view.service';
import { StatisticModifier, T } from '../../libs/types/common';
import { ProductStatus } from '../../libs/enums/product.enum';
import { ViewGroup } from '../../libs/enums/view.enum';
import moment from 'moment';
import { lookupAuthMemberLiked, lookupMember, shapeIntoMongoObjectId } from '../../libs/config';
import { LikeService } from '../like/like.service';
import { LikeInput } from '../../libs/dto/like/like.input';
import { LikeGroup } from '../../libs/enums/like.enum';
import { UpdateProductInput } from '../../libs/dto/product/product.update';
import { NotificationService } from '../notification/notification.service';
import { NotificationGroup, NotificationType } from '../../libs/enums/notification.enum';

@Injectable()
export class ProductService {
	constructor(
		@InjectModel('Product') private readonly productModel: Model<Product>,
		private memberService: MemberService,
		private viewService: ViewService,
		private likeService: LikeService,
		private notificationService: NotificationService,
	) {}

	public async createProduct(input: ProductInput): Promise<Product> {
		try {
			input['productSlug'] = this.generateSlug(input.productName);
			const result = await this.productModel.create(input);
			await this.memberService.memberStatsEditor({
				_id: result.memberId,
				targetKey: 'memberProducts',
				modifier: 1,
			});
			return result;
		} catch (err: any) {
			console.log('createProduct error:', err.message);
			throw new InternalServerErrorException(Message.CREATE_FAILED);
		}
	}

	public async getProduct(memberId: ObjectId, productId: ObjectId): Promise<Product> {
		const search = {
			_id: productId,
			productStatus: ProductStatus.ACTIVE,
		};

		const targetProduct: Product = await this.productModel.findOne(search).lean().exec();
		if (!targetProduct) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		if (memberId) {
			const viewInput = { memberId, viewRefId: productId, viewGroup: ViewGroup.PRODUCT };
			const newView = await this.viewService.recordView(viewInput);
			if (newView) {
				await this.productStatsEditor({ _id: productId, targetKey: 'productViews', modifier: 1 });
				targetProduct.productViews++;
			}

			const likeInput = { memberId, likeRefId: productId, likeGroup: LikeGroup.PRODUCT };
			targetProduct.meLiked = await this.likeService.checkLikeExistance(likeInput);
		}
		targetProduct.memberData = await this.memberService.getMember(null, targetProduct.memberId);
		return targetProduct;
	}

	public async updateProduct(memberId: ObjectId, input: UpdateProductInput): Promise<Product> {
		let { productStatus, soldAt, deletedAt } = input;
		const search: T = {
			_id: input._id,
			memberId,
			productStatus: ProductStatus.ACTIVE,
		};
		if (productStatus === ProductStatus.SOLD) soldAt = moment().toDate();
		else if (productStatus === ProductStatus.DELETED) deletedAt = moment().toDate();

		const result = await this.productModel.findOneAndUpdate(search, input, { new: true }).exec();
		if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);

		if (soldAt || deletedAt) {
			await this.memberService.memberStatsEditor({
				_id: memberId,
				targetKey: 'memberProducts',
				modifier: -1,
			});
		}
		return result;
	}

	public async getProducts(memberId: ObjectId, input: ProductInquiry): Promise<Products> {
		const match: T = { productStatus: ProductStatus.ACTIVE };
		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC };

		this.shapeMatchQuery(match, input);

		const result = await this.productModel
			.aggregate([
				{ $match: match },
				{ $sort: sort },
				{
					$facet: {
						list: [
							{ $skip: (input.page - 1) * input.limit },
							{ $limit: input.limit },
							lookupAuthMemberLiked(memberId ?? null, '$_id'),
							lookupMember,
							{ $unwind: { path: '$memberData', preserveNullAndEmptyArrays: true } },
						],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();

		if (!result || !result[0]) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
		return result[0];
	}

	private shapeMatchQuery(match: T, input: ProductInquiry): void {
		if (!input.search) return;

		const {
			memberId,
			productTypeList,
			productConditionList,
			productAgeCategoryList,
			productColorList,
			productSizeList,
			brakeTypeList,
			suspensionList,
			priceRange,
			productBrand,
			text,
		} = input.search;

		if (memberId) match.memberId = shapeIntoMongoObjectId(memberId);
		if (productTypeList?.length) match.productType = { $in: productTypeList };
		if (productConditionList?.length) match.productCondition = { $in: productConditionList };
		if (productAgeCategoryList?.length) match.productAgeCategory = { $in: productAgeCategoryList };
		if (productColorList?.length) match.productColor = { $in: productColorList };
		if (productSizeList?.length) match.productSize = { $in: productSizeList };
		if (brakeTypeList?.length) match.productBrakeType = { $in: brakeTypeList };
		if (suspensionList?.length) match.productSuspension = { $in: suspensionList };
		if (priceRange) match.productPrice = { $gte: priceRange.start, $lte: priceRange.end };
		if (productBrand) match.productBrand = { $regex: new RegExp(productBrand, 'i') };
		if (text) match.$or = [
			{ productName: { $regex: new RegExp(text, 'i') } },
			{ productBrand: { $regex: new RegExp(text, 'i') } },
			{ productDesc: { $regex: new RegExp(text, 'i') } },
		];
	}

	public async getFavorites(memberId: ObjectId, input: OrdinaryInquiry): Promise<Products> {
		return await this.likeService.getFavoriteProducts(memberId, input);
	}

	public async getVisited(memberId: ObjectId, input: OrdinaryInquiry): Promise<Products> {
		return await this.viewService.getVisitedProducts(memberId, input);
	}

	public async getAllProductsByAdmin(input: AllProductInquiry): Promise<Products> {
		const { productStatus, productType } = input.search;
		const match: T = {};
		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC };

		if (productStatus) match.productStatus = productStatus;
		if (productType) match.productType = productType;

		const result = await this.productModel
			.aggregate([
				{ $match: match },
				{ $sort: sort },
				{
					$facet: {
						list: [
							{ $skip: (input.page - 1) * input.limit },
							{ $limit: input.limit },
							lookupMember,
							{ $unwind: { path: '$memberData', preserveNullAndEmptyArrays: true } },
						],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();

		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
		return result[0];
	}

	public async updateProductByAdmin(input: UpdateProductInput): Promise<Product> {
		let { productStatus, soldAt, deletedAt } = input;
		const search = { _id: input._id };

		if (productStatus === ProductStatus.SOLD) soldAt = moment().toDate();
		else if (productStatus === ProductStatus.DELETED) deletedAt = moment().toDate();

		const result = await this.productModel.findOneAndUpdate(search, input, { new: true }).exec();
		if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);

		if (soldAt || deletedAt) {
			await this.memberService.memberStatsEditor({
				_id: result.memberId,
				targetKey: 'memberProducts',
				modifier: -1,
			});
		}

		// Notify the seller when admin changes their product status
		if (productStatus === ProductStatus.ACTIVE) {
			this.notificationService.createNotification({
				notificationType:  NotificationType.PRODUCT_APPROVED,
				notificationGroup: NotificationGroup.PRODUCT,
				notificationTitle: 'Your bike listing has been approved',
				authorId:          result.memberId,  // system — reuse seller id; frontend hides self-notifications
				receiverId:        result.memberId,
				productId:         result._id,
			});
		} else if (productStatus === ProductStatus.DELETED) {
			this.notificationService.createNotification({
				notificationType:  NotificationType.PRODUCT_REJECTED,
				notificationGroup: NotificationGroup.PRODUCT,
				notificationTitle: 'Your bike listing has been removed by an admin',
				authorId:          result.memberId,
				receiverId:        result.memberId,
				productId:         result._id,
			});
		}

		return result;
	}

	public async likeTargetProduct(memberId: ObjectId, likeRefId: ObjectId): Promise<Product> {
		const target: Product = await this.productModel
			.findOne({ _id: likeRefId, productStatus: ProductStatus.ACTIVE })
			.exec();
		if (!target) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		const likeInput: LikeInput = { memberId, likeRefId, likeGroup: LikeGroup.PRODUCT };
		const modifier: number = await this.likeService.toggleLike(likeInput);
		const result = await this.productStatsEditor({ _id: likeRefId, targetKey: 'productLikes', modifier });

		if (!result) throw new InternalServerErrorException(Message.SOMETHING_WENT_WRONG);

		// Fire notification only on a new like (modifier +1), not on unlike
		if (modifier === 1) {
			this.notificationService.createNotification({
				notificationType:  NotificationType.LIKE_PRODUCT,
				notificationGroup: NotificationGroup.PRODUCT,
				notificationTitle: 'Someone liked your bike listing',
				authorId:          memberId,
				receiverId:        target.memberId,
				productId:         likeRefId,
			});
		}

		return result;
	}

	public async removeProductByAdmin(productId: ObjectId): Promise<Product> {
		const result = await this.productModel
			.findOneAndDelete({ _id: productId, productStatus: ProductStatus.DELETED })
			.exec();
		if (!result) throw new InternalServerErrorException(Message.REMOVE_FAILED);
		return result;
	}

	public async productStatsEditor(input: StatisticModifier): Promise<Product> {
		const { _id, targetKey, modifier } = input;
		return await this.productModel
			.findByIdAndUpdate(_id, { $inc: { [targetKey]: modifier } }, { new: true })
			.exec();
	}

	public async setProductRating(productId: ObjectId, rating: number): Promise<void> {
		await this.productModel
			.findByIdAndUpdate(productId, { productRating: Math.round(rating * 10) / 10 })
			.exec();
	}

	private generateSlug(name: string): string {
		return name
			.toLowerCase()
			.trim()
			.replace(/[^a-z0-9\s-]/g, '')
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-')
			+ '-' + Date.now().toString(36);
	}
}
