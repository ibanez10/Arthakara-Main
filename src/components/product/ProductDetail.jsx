"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchProductDetail } from "@/app/api/ProductApi";

export default function ProductDetail() {
  const { id } = useParams();
  const router = useRouter();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedFlavorVariants, setSelectedFlavorVariants] = useState([]);
  const [selectedScents, setSelectedScents] = useState([]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const loadData = async () => {
      const data = await fetchProductDetail(id);

      if (!data) {
        console.error("Product not found or API error");
      }

      setProduct(data);
      setLoading(false);
    };

    loadData();
  }, [id]);

  // =========================
  // QTY
  // =========================
  const increaseQty = () => setQuantity((q) => q + 1);

  const decreaseQty = () => {
    if (quantity > 1) setQuantity((q) => q - 1);
  };

  // =========================
  // SELECT FLAVOR VARIANT (MAX 2)
  // =========================
  const handleSelectFlavorVariant = (flavorVariant) => {
    const isSelected = selectedFlavorVariants.find((fv) => fv.id === flavorVariant.id);

    if (isSelected) {
      // remove
      setSelectedFlavorVariants(selectedFlavorVariants.filter((fv) => fv.id !== flavorVariant.id));
    } else {
      if (selectedFlavorVariants.length >= 2) {
        alert("Maksimal pilih 2 varian");
        return;
      }

      setSelectedFlavorVariants([...selectedFlavorVariants, flavorVariant]);
    }
  };

  // =========================
  // SELECT SCENT (MAX 2)
  // =========================
  const handleSelectScent = (scent) => {
    const isSelected = selectedScents.find((s) => s.id === scent.id);

    if (isSelected) {
      // remove
      setSelectedScents(selectedScents.filter((s) => s.id !== scent.id));
    } else {
      if (selectedScents.length >= 2) {
        alert("Maksimal pilih 2 wangi");
        return;
      }

      setSelectedScents([...selectedScents, scent]);
    }
  };

  const totalPrice = (product?.price || 0) * quantity;

  // =========================
  // CHECKOUT
  // =========================
  const handleCheckout = () => {
    if (!selectedVariant) return alert("Pilih warna dulu");

    if (selectedVariant.stock === 0) return alert("Stok habis");

    if (selectedFlavorVariants.length === 0) {
      return alert("Pilih minimal 1 varian rasa/wangi");
    }

    if (selectedFlavorVariants.length > 2) {
      return alert("Maksimal 2 varian rasa/wangi");
    }

    const params = new URLSearchParams({
      product_id: product.id,
      product_variant_id: selectedVariant.id,
      flavor_variant_ids: JSON.stringify(selectedFlavorVariants.map((fv) => fv.id)),
      scents: JSON.stringify(selectedScents.map((s) => s.id)),
      name: product.name,
      price: product.price,
      quantity: quantity,
    });

    router.push(`/checkout?${params.toString()}`);
  };

  // =========================
  // LOADING
  // =========================
  if (loading) {
    return <div className="text-center mt-20">Loading...</div>;
  }

  // =========================
  // ERROR
  // =========================
  if (!product) {
    return (
      <div className="text-center mt-20 text-red-500">
        Produk tidak ditemukan
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-16 px-4">
      <div className="max-w-6xl mx-auto mt-28 grid md:grid-cols-2 gap-10 bg-white p-6 rounded-xl shadow">

        {/* IMAGE */}
        <div className="w-full h-[400px] bg-gray-100 rounded-xl overflow-hidden">
          <img
            src={product?.usage_image || "/no-image.png"}
            alt={product?.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* DETAIL */}
        <div>
          <h1 className="text-3xl font-bold mb-3 text-gray-800">
            {product.name}
          </h1>

          <p className="text-2xl text-cyan-600 font-bold mb-6">
            Rp {Number(product.price).toLocaleString("id-ID")}
          </p>

          {/* =========================
              VARIANT WARNA (MAX 1)
          ========================= */}
          <div className="mb-6">
            <h3 className="font-semibold mb-2 text-gray-700">Pilih Warna</h3>

            {product.variants?.length > 0 ? (
              <div className="flex gap-2 flex-wrap">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariant(v)}
                    className={`px-4 py-2 rounded border ${
                      selectedVariant?.id === v.id
                        ? "bg-cyan-600 text-white"
                        : "bg-white"
                    }`}
                  >
                    {v.color || "No Color"}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-gray-700 text-sm">
                Tidak ada varian warna
              </p>
            )}
          </div>

          {/* =========================
              FLAVOR VARIANTS (RASA/WANGI - MAX 2)
          ========================= */}
          <div className="mb-6">
            <h3 className="font-semibold mb-2 text-gray-700">
              Pilih Rasa/Wangi (maks 2)
            </h3>

            <p className="text-sm text-gray-500 mb-2">
              Dipilih: {selectedFlavorVariants.length}/2
            </p>

            {product.flavor_variants?.length > 0 ? (
              <div className="flex gap-2 flex-wrap">
                {product.flavor_variants.map((fv) => {
                  const isActive = selectedFlavorVariants.some(
                    (x) => x.id === fv.id
                  );

                  return (
                    <button
                      key={fv.id}
                      onClick={() => handleSelectFlavorVariant(fv)}
                      className={`px-4 py-2 rounded border text-sm ${
                        isActive
                          ? "bg-purple-600 text-white border-purple-600"
                          : "bg-white border-gray-300"
                      }`}
                    >
                      {fv.name}
                      <span className="text-xs ml-1">({fv.type})</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">
                Tidak ada varian rasa/wangi
              </p>
            )}
          </div>

          {/* =========================
              SCENT (MAX 2) - OPTIONAL
          ========================= */}
          {product.scents?.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold mb-2 text-gray-700">
                Pilih Wangi Tambahan (maks 2) - Opsional
              </h3>

              <p className="text-sm text-gray-500 mb-2">
                Dipilih: {selectedScents.length}/2
              </p>

              <div className="flex gap-2 flex-wrap">
                {product.scents.map((s) => {
                  const isActive = selectedScents.some(
                    (x) => x.id === s.id
                  );

                  return (
                    <button
                      key={s.id}
                      onClick={() => handleSelectScent(s)}
                      className={`px-4 py-2 rounded border text-sm ${
                        isActive
                          ? "bg-green-600 text-white border-green-600"
                          : "bg-white border-gray-300"
                      }`}
                    >
                      {s.name}
                      {s.extra_price > 0 && (
                        <span className="text-xs ml-1">
                          (+Rp {Number(s.extra_price).toLocaleString("id-ID")})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STOCK */}
          {selectedVariant && (
            <div className="mb-4">
              <p className="font-semibold">
                Stock:{" "}
                {selectedVariant.stock > 0
                  ? selectedVariant.stock
                  : "Habis"}
              </p>
            </div>
          )}

          {/* QTY */}
          <div className="mb-6">
            <h3 className="font-semibold mb-2 text-gray-700">Jumlah</h3>
            <div className="flex items-center gap-4">
              <button
                onClick={decreaseQty}
                className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
              >
                -
              </button>
              <span className="w-8 text-center">{quantity}</span>
              <button
                onClick={increaseQty}
                className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
              >
                +
              </button>
            </div>
          </div>

          {/* TOTAL */}
          <div className="mb-6">
            <h3 className="font-semibold mb-2">Total Harga</h3>
            <p className="text-2xl font-bold text-green-600">
              Rp {totalPrice.toLocaleString("id-ID")}
            </p>
          </div>

          {/* BUTTON */}
          <button
            onClick={handleCheckout}
            disabled={!selectedVariant || selectedVariant.stock === 0}
            className="w-full bg-cyan-600 text-white py-3 rounded-lg font-semibold hover:bg-cyan-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
          >
            {selectedVariant?.stock === 0
              ? "Stok Habis"
              : "Lanjut ke Checkout"}
          </button>
        </div>

      </div>
    </div>
  );
}

