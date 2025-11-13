export class CreatePropertyDto {
  title: string;
  address: string;
  bedrooms: number;
  bathrooms: number;
  price: number;
  status?: string;
  ownerId: string;
}