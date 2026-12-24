export interface ISaree {
  title: string;
  category: string;
  fabric: string;
  color: string;
  price: number;
  stock: number;
  imageUrl: string;
  description: string;
  createdAt?: Date | undefined;
  updatedAt?: Date | undefined;
}
