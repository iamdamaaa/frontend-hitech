import React, { useEffect, useState } from 'react';
import DefaultImage from '../../../assets/DefaultImage.svg';

const MAX_CARD_TITLE_LENGTH = 100;

function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function isValidCardProduct(product) {
  if (!product || typeof product !== 'object') return false;

  const hasValidName =
    typeof product.product_name === 'string' &&
    product.product_name.trim().length > 0 &&
    product.product_name.trim().length <= MAX_CARD_TITLE_LENGTH;

  const numericPrice = Number(product.price);
  const hasValidPrice = Number.isFinite(numericPrice) && numericPrice >= 0;

  return hasValidName && hasValidPrice;
}

function ProductCard({ product, onBuy, onDetail }) {
  const [imgSrc, setImgSrc] = useState(product?.image || DefaultImage);

  useEffect(() => {
    setImgSrc(product?.image || DefaultImage);
  }, [product?.image]);

  if (!isValidCardProduct(product)) {
    return null;
  }

  const productName = product.product_name.trim();
  const formattedPrice = formatRupiah(Number(product.price));
  const stok = Number.isFinite(Number(product.stok)) ? Number(product.stok) : 0;
  const isOutOfStock = stok <= 0;

  return (
    <article className="flex flex-col justify-between bg-[#EFE8DD] text-[#303841] border-2 border-[#303841] shadow-[4px_4px_0px_#303841] overflow-hidden">
      <div className="h-36 sm:h-44 w-full bg-white border-b-2 border-[#303841] p-3 sm:p-4 flex items-center justify-center">
        <img
          src={imgSrc}
          alt={productName}
          loading="lazy"
          onError={() => {
            if (imgSrc !== DefaultImage) {
              setImgSrc(DefaultImage);
            }
          }}
          className="max-h-full max-w-full object-contain block"
        />
      </div>

      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-1">
            {typeof product.category === 'string' &&
              product.category.trim().length > 0 && (
                <span className="inline-block px-2 py-0.5 text-[10px] font-black uppercase bg-[#76ABAE]/40 text-[#303841] border border-[#303841]">
                  {product.category.trim()}
                </span>
              )}

            <span
              className={`inline-block px-2 py-0.5 text-[10px] font-black border border-[#303841] ${
                isOutOfStock
                  ? 'bg-[#A63D2F] text-[#EFE8DD]'
                  : 'bg-[#EFE8DD] text-[#303841]'
              }`}
            >
              {isOutOfStock ? 'Habis' : `Stok: ${stok}`}
            </span>
          </div>

          <h2 className="text-xs sm:text-sm font-black leading-snug text-[#303841] line-clamp-2">
            {productName}
          </h2>

          <p className="inline-block px-2 py-0.5 text-xs sm:text-sm font-black bg-[#E5A93B] text-[#303841] border border-[#303841]">
            {formattedPrice}
          </p>
        </div>

        <div className="pt-2 border-t border-[#303841]/25 grid grid-cols-2 gap-1.5 sm:gap-2">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => onBuy?.(product)}
            className="px-2 py-1.5 text-[11px] sm:text-xs font-black bg-[#FF5722] text-[#EFE8DD] border-2 border-[#303841] shadow-[2px_2px_0px_#303841] hover:bg-[#A63D2F] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            {isOutOfStock ? 'Habis' : 'Beli'}
          </button>

          <button
            type="button"
            onClick={() => onDetail?.(product)}
            className="px-2 py-1.5 text-[11px] sm:text-xs font-black bg-[#76ABAE] text-[#303841] border-2 border-[#303841] shadow-[2px_2px_0px_#303841] hover:bg-[#E5A93B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
          >
            Detail
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;