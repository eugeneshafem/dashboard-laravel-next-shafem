import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { ProductPhoto } from '@/components/ui/ProductPhoto';
import { formatPrice } from '@/lib/format';
import type { BestProduct } from '@/lib/statistics';
import type { Column } from '@/types/table';

const link = ({ id, name }: BestProduct) => (
  <Link href={`/products/${id}`} className="font-medium transition-colors hover:text-accent-text">
    {name}
  </Link>
);

const COLUMNS: Column<BestProduct>[] = [
  {
    key: 'name',
    title: 'Товар',
    width: 290,
    isFluid: true,
    className: '!pl-[17px]',
    cell: (row) => (
      <div className="flex items-center gap-2.5">
        <ProductPhoto photo={row.photo} size={32} />
        <span className="line-clamp-2 leading-[16px]">{link(row)}</span>
      </div>
    ),
  },
  { key: 'count', title: 'Продано', width: 110, align: 'right', cell: ({ count }) => `${count} шт.` },
  {
    key: 'sum',
    title: 'Сума',
    width: 144,
    align: 'right',
    className: '!pr-[21px]',
    cell: ({ sum }) => <span className="font-semibold">{formatPrice(sum)}</span>,
  },
];

const TITLE = 'Найкраще продаються';

/** A table with its own heading on a computer, one card with rows on a phone. */
export function BestProducts({ products }: { products: BestProduct[] }) {
  return (
    <section className="best-products">
      <div className="flex flex-col gap-2.5 max-lg:hidden">
        <h2 className="text-15 font-semibold leading-[18px]">{TITLE}</h2>
        <DataTable
          label={TITLE}
          columns={COLUMNS}
          rows={products}
          rowId={({ id }) => id}
          rowName={({ name }) => name}
          rowHeight={44}
          card={() => null}
        />
      </div>
      <Card isTight title={TITLE} className="lg:hidden">
        <ul className="-mb-1.5">
          {products.map((product) => (
            <li key={product.id} className="flex items-center gap-3 border-t border-line py-2.5">
              <ProductPhoto photo={product.photo} size={44} />
              <div className="flex min-w-0 grow flex-col gap-1">
                <p className="text-14 leading-[17px]">{link(product)}</p>
                <p className="flex justify-between text-13 leading-[17px] text-ink-secondary">
                  Продано: {product.count} шт.
                  <span className="text-14 font-bold text-ink">{formatPrice(product.sum)}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
