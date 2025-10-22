import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";
import type { ContactSellerResult, ListingDetailDto, ListingDto, MarketplaceSummaryDto, Page } from "@some/contracts";
import { UserId } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { ContactSellerDto, CreateListingDto, ListingQueryDto } from "./dto/marketplace.dto.js";
import { MarketplaceService } from "./marketplace.service.js";

@Controller()
@UseGuards(JwtAuthGuard)
export class MarketplaceController {
  constructor(private readonly marketplace: MarketplaceService) {}

  @Get("marketplace/listings")
  list(@UserId() userId: string, @Query() query: ListingQueryDto): Promise<Page<ListingDto>> {
    return this.marketplace.list(userId, query);
  }

  @Post("marketplace/listings")
  create(@UserId() userId: string, @Body() body: CreateListingDto): Promise<ListingDetailDto> {
    return this.marketplace.create(userId, body);
  }

  @Get("marketplace/listings/:id")
  get(@UserId() userId: string, @Param("id", ParseUUIDPipe) id: string): Promise<ListingDetailDto> {
    return this.marketplace.get(id, userId);
  }

  @Delete("marketplace/listings/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@UserId() userId: string, @Param("id", ParseUUIDPipe) id: string): Promise<void> {
    return this.marketplace.remove(id, userId);
  }

  @Get("marketplace/listings/:id/similar")
  similar(@UserId() userId: string, @Param("id", ParseUUIDPipe) id: string): Promise<ListingDto[]> {
    return this.marketplace.similar(id, userId);
  }

  @Put("marketplace/listings/:id/save")
  @HttpCode(HttpStatus.NO_CONTENT)
  save(@UserId() userId: string, @Param("id", ParseUUIDPipe) id: string): Promise<void> {
    return this.marketplace.setSaved(userId, id, true);
  }

  @Delete("marketplace/listings/:id/save")
  @HttpCode(HttpStatus.NO_CONTENT)
  unsave(@UserId() userId: string, @Param("id", ParseUUIDPipe) id: string): Promise<void> {
    return this.marketplace.setSaved(userId, id, false);
  }

  @Post("marketplace/listings/:id/contact")
  contact(
    @UserId() userId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: ContactSellerDto,
  ): Promise<ContactSellerResult> {
    return this.marketplace.contactSeller(userId, id, body.body);
  }

  @Get("me/marketplace")
  summary(@UserId() userId: string): Promise<MarketplaceSummaryDto> {
    return this.marketplace.summary(userId);
  }
}
