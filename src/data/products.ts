export type Product = {
  id: number;
  name: string;
  detail: string;
  price: number;
  oldPrice?: number;
  image: string;
  category: string;
  rating: number;
  reviews: number;
  unit: string;
};

export const categories = [
  { id: 'todos', name: 'Todos', icon: '🛒' },
  { id: 'bebidas', name: 'Bebidas', icon: '🥤' },
  { id: 'salgadinhos', name: 'Salgadinhos', icon: '🍿' },
  { id: 'doces', name: 'Doces', icon: '🍫' },
  { id: 'higiene', name: 'Higiene', icon: '🧼' },
  { id: 'utilidades', name: 'Utilidades', icon: '🔋' },
];

export const products: Product[] = [
  {
    id: 1,
    name: 'Refrigerante Cola 2L',
    detail: 'Garrafa família bem gelada',
    price: 8.99,
    oldPrice: 10.49,
    image:
      'https://images.pexels.com/photos/5869812/pexels-photo-5869812.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'bebidas',
    rating: 4.8,
    reviews: 214,
    unit: 'un',
  },
  {
    id: 2,
    name: 'Refrigerante Guaraná 350ml',
    detail: 'Lata gelada na hora',
    price: 4.49,
    image:
      'https://images.pexels.com/photos/34405414/pexels-photo-34405414.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'bebidas',
    rating: 4.6,
    reviews: 132,
    unit: 'un',
  },
  {
    id: 3,
    name: 'Suco de Uva Integral 1L',
    detail: 'Sem adição de açúcar',
    price: 12.9,
    image:
      'https://images.pexels.com/photos/38853682/pexels-photo-38853682.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'bebidas',
    rating: 4.7,
    reviews: 88,
    unit: 'un',
  },
  {
    id: 4,
    name: 'Batata Chips Salgada',
    detail: 'Crocrante e na medida',
    price: 7.49,
    oldPrice: 8.99,
    image:
      'https://images.pexels.com/photos/19993431/pexels-photo-19993431.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'salgadinhos',
    rating: 4.9,
    reviews: 301,
    unit: 'pacote',
  },
  {
    id: 5,
    name: 'Mix de Salgadinhos',
    detail: 'Variado para a turma toda',
    price: 14.9,
    image:
      'https://images.pexels.com/photos/18925018/pexels-photo-18925018.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'salgadinhos',
    rating: 4.5,
    reviews: 76,
    unit: 'kit',
  },
  {
    id: 6,
    name: 'Bala de Gelatina Cola',
    detail: 'Docinhos clássicos',
    price: 3.29,
    image:
      'https://images.pexels.com/photos/36461/cola-bottles-fruit-jelly-gummibarchen.jpg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'doces',
    rating: 4.4,
    reviews: 59,
    unit: 'pacote',
  },
  {
    id: 7,
    name: 'Vitamina de Goma Cítrica',
    detail: 'Rica em vitamina C',
    price: 19.9,
    image:
      'https://images.pexels.com/photos/14029292/pexels-photo-14029292.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'doces',
    rating: 4.3,
    reviews: 41,
    unit: 'pote',
  },
  {
    id: 8,
    name: 'Sabonete Cremoso',
    detail: 'Pele macia e hidratada',
    price: 2.99,
    image:
      'https://images.pexels.com/photos/6901810/pexels-photo-6901810.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'higiene',
    rating: 4.2,
    reviews: 63,
    unit: 'un',
  },
  {
    id: 9,
    name: 'Kit Higiene Viagem',
    detail: 'Compacto para levar junto',
    price: 16.9,
    oldPrice: 19.9,
    image:
      'https://images.pexels.com/photos/13787562/pexels-photo-13787562.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'higiene',
    rating: 4.6,
    reviews: 27,
    unit: 'kit',
  },
  {
    id: 10,
    name: 'Lata Térmica Keep Hot',
    detail: 'Mantém a bebida na temperatura',
    price: 24.9,
    image:
      'https://images.pexels.com/photos/35740586/pexels-photo-35740586.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'utilidades',
    rating: 4.7,
    reviews: 52,
    unit: 'un',
  },
  {
    id: 11,
    name: 'Cesta Merenda Completa',
    detail: 'Tudo o que a Fila precisa',
    price: 34.9,
    image:
      'https://images.pexels.com/photos/10763771/pexels-photo-10763771.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'utilidades',
    rating: 4.8,
    reviews: 35,
    unit: 'cesta',
  },
  {
    id: 12,
    name: 'Geladeira de Bebidas',
    detail: 'Pack do hemisfério gelado',
    price: 39.9,
    oldPrice: 49.9,
    image:
      'https://images.pexels.com/photos/29409104/pexels-photo-29409104.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    category: 'bebidas',
    rating: 4.9,
    reviews: 118,
    unit: 'pack',
  },
];
