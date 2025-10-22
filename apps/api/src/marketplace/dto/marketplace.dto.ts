import { ContactSellerBody, CreateListingBody, ListingQuery } from "@some/contracts";
import { createZodDto } from "nestjs-zod";

export class ListingQueryDto extends createZodDto(ListingQuery) {}
export class CreateListingDto extends createZodDto(CreateListingBody) {}
export class ContactSellerDto extends createZodDto(ContactSellerBody) {}
