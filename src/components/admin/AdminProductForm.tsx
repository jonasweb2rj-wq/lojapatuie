import React, { useState } from 'react';
import { Loader2, Plus, Trash2, Upload, Video, X } from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
  ProductStatus,
  ProductVariation,
} from '../../types/store';
import { uploadMediaFile } from '../../lib/mediaUpload';
import { ProductImage } from '../ProductImage';

interface AdminProductFormProps {
  initial?: Product | null;
  onCancel: () => void;
  onSave: (
    data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => Promise<void>;
}

export const AdminProductForm: React.FC<AdminProductFormProps> = ({
  initial,
  onCancel,
  onSave,
}) => {
  const [name, setName] = useState(initial?.name || '');
  const [price, setPrice] = useState(initial ? String(initial.price) : '');
  const [promoPrice, setPromoPrice] = useState(
    initial?.promoPrice ? String(initial.promoPrice) : ''
  );
  const [originalPrice, setOriginalPrice] = useState(
    initial?.originalPrice ? String(initial.originalPrice) : ''
  );
  const [category, setCategory] = useState<ProductCategory>(initial?.category || 'Calcinhas');
  const [status, setStatus] = useState<ProductStatus>(initial?.status || 'Disponível');
  const [description, setDescription] = useState(initial?.description || '');
  const [featured, setFeatured] = useState(Boolean(initial?.featured));
  const [stockCount, setStockCount] = useState(
    initial?.stockCount !== undefined ? String(initial.stockCount) : '10'
  );
  const [images, setImages] = useState<string[]>(initial?.images || []);
  const [videos, setVideos] = useState<string[]>(initial?.videos || []);
  const [imageUrlDraft, setImageUrlDraft] = useState('');
  const [videoUrlDraft, setVideoUrlDraft] = useState('');
  const [variations, setVariations] = useState<ProductVariation[]>(initial?.variations || []);
  const [newVarLabel, setNewVarLabel] = useState('');
  const [newVarOptions, setNewVarOptions] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      const remaining = 10 - images.length;
      const slice = Array.from(files).slice(0, remaining);
      const uploaded: string[] = [];
      for (const file of slice) {
        const res = await uploadMediaFile(file, 'products/images');
        uploaded.push(res.url);
      }
      setImages((prev) => [...prev, ...uploaded].slice(0, 10));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar imagem.');
    } finally {
      setUploading(false);
    }
  };

  const handleVideoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      const remaining = 5 - videos.length;
      const slice = Array.from(files).slice(0, remaining);
      const uploaded: string[] = [];
      for (const file of slice) {
        const res = await uploadMediaFile(file, 'products/videos');
        uploaded.push(res.url);
      }
      setVideos((prev) => [...prev, ...uploaded].slice(0, 5));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar vídeo.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlDraft.trim();
    if (!trimmed || images.length >= 10) return;
    setImages((prev) => [...prev, trimmed]);
    setImageUrlDraft('');
  };

  const handleAddVideoUrl = () => {
    const trimmed = videoUrlDraft.trim();
    if (!trimmed || videos.length >= 5) return;
    setVideos((prev) => [...prev, trimmed]);
    setVideoUrlDraft('');
  };

  const handleAddVariation = () => {
    const label = newVarLabel.trim();
    const opts = newVarOptions
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!label || opts.length === 0) return;
    setVariations((prev) => [...prev, { label, options: opts }]);
    setNewVarLabel('');
    setNewVarOptions('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsedPrice = Number(price.replace(',', '.'));
    if (!name.trim()) {
      setError('Informe o nome do produto.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Informe um preço válido.');
      return;
    }

    const parsedPromo = promoPrice.trim() ? Number(promoPrice.replace(',', '.')) : null;
    const parsedOrig = originalPrice.trim() ? Number(originalPrice.replace(',', '.')) : null;

    setSaving(true);
    try {
      await onSave({
        id: initial?.id,
        name: name.trim(),
        price: parsedPrice,
        promoPrice: parsedPromo && Number.isFinite(parsedPromo) ? parsedPromo : null,
        originalPrice: parsedOrig && Number.isFinite(parsedOrig) ? parsedOrig : null,
        category,
        status,
        description: description.trim(),
        featured,
        stockCount: Math.max(0, parseInt(stockCount, 10) || 0),
        salesCount: initial?.salesCount ?? 0,
        images,
        videos,
        variations,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar produto.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-6">
      <div className="absolute inset-0 bg-[#161110]/70" onClick={onCancel} />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-[820px] max-h-[100vh] md:max-h-[90vh] overflow-y-auto bg-[#FAF8F5] border border-[#E6DBD0]"
      >
        <div className="sticky top-0 z-10 bg-[#FAF8F5] px-6 py-4 border-b border-[#E6DBD0] flex items-center justify-between">
          <h3 className="font-serif text-xl text-[#161110]">
            {initial ? 'Editar Produto' : 'Novo Produto'}
          </h3>
          <button type="button" onClick={onCancel} className="p-2 text-[#6E625D] hover:text-[#161110]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#6E625D] mb-1.5">Nome do produto *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6E625D] mb-1.5">Categoria *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A]"
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-[#6E625D] mb-1.5">Status *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProductStatus)}
                className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A]"
              >
                <option value="Disponível">Disponível</option>
                <option value="Esgotado">Esgotado</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-[#6E625D] mb-1.5">Preço (R$) *</label>
              <input
                type="text"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="89.90"
                className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6E625D] mb-1.5">
                Preço promocional (opcional)
              </label>
              <input
                type="text"
                value={promoPrice}
                onChange={(e) => setPromoPrice(e.target.value)}
                placeholder="79.90"
                className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6E625D] mb-1.5">
                Preço anterior / &quot;De&quot; (opcional)
              </label>
              <input
                type="text"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                placeholder="149.90"
                className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6E625D] mb-1.5">Quantidade em estoque</label>
              <input
                type="number"
                min={0}
                value={stockCount}
                onChange={(e) => setStockCount(e.target.value)}
                className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A] tabular-nums"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs text-[#6E625D] mb-1.5">Descrição</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-sm text-[#161110] cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="accent-[#5C0A0A]"
                />
                <span>Destacar este produto na vitrine principal</span>
              </label>
            </div>
          </div>

          {/* Photos (up to 10) */}
          <div className="border-t border-[#E6DBD0] pt-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.12em] text-[#6E625D] font-medium">
                Fotos ({images.length}/10)
              </span>
              <label className="inline-flex items-center gap-2 px-3 py-1.5 border border-[#5C0A0A] text-[#5C0A0A] text-xs cursor-pointer hover:bg-[#5C0A0A] hover:text-[#FAF8F5] transition-colors">
                {uploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>Enviar do dispositivo</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleImageUpload(e.target.files)}
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrlDraft}
                onChange={(e) => setImageUrlDraft(e.target.value)}
                placeholder="Ou cole a URL da foto (https://...)"
                className="flex-1 h-9 px-3 bg-white border border-[#D8CBBF] text-xs focus:outline-none focus:border-[#5C0A0A]"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="px-3 h-9 bg-[#161110] text-[#FAF8F5] text-xs"
              >
                Adicionar
              </button>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5 pt-2">
                {images.map((url, idx) => (
                  <div key={`${url.slice(0, 24)}-${idx}`} className="relative group aspect-[3/4] bg-[#F3EFEA] overflow-hidden">
                    <ProductImage src={url} alt={`Foto ${idx + 1}`} aspectClass="aspect-auto h-full" />
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-1 right-1 w-6 h-6 bg-[#161110]/85 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Videos (up to 5) */}
          <div className="border-t border-[#E6DBD0] pt-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.12em] text-[#6E625D] font-medium">
                Vídeos ({videos.length}/5)
              </span>
              <label className="inline-flex items-center gap-2 px-3 py-1.5 border border-[#161110] text-[#161110] text-xs cursor-pointer hover:bg-[#161110] hover:text-[#FAF8F5] transition-colors">
                <Video className="w-3.5 h-3.5" />
                <span>Enviar vídeo</span>
                <input
                  type="file"
                  accept="video/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleVideoUpload(e.target.files)}
                />
              </label>
            </div>
            <div className="flex gap-2">
              <input
                type="url"
                value={videoUrlDraft}
                onChange={(e) => setVideoUrlDraft(e.target.value)}
                placeholder="Ou cole a URL do vídeo MP4 (https://...)"
                className="flex-1 h-9 px-3 bg-white border border-[#D8CBBF] text-xs focus:outline-none focus:border-[#5C0A0A]"
              />
              <button
                type="button"
                onClick={handleAddVideoUrl}
                className="px-3 h-9 bg-[#161110] text-[#FAF8F5] text-xs"
              >
                Adicionar
              </button>
            </div>
            {videos.length > 0 && (
              <ul className="space-y-1.5 text-xs">
                {videos.map((v, idx) => (
                  <li key={idx} className="flex items-center justify-between bg-[#F3EFEA] px-3 py-2">
                    <span className="truncate max-w-[85%]">{v}</span>
                    <button
                      type="button"
                      onClick={() => setVideos((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-[#9E1C1C]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Variations */}
          <div className="border-t border-[#E6DBD0] pt-5 space-y-3">
            <span className="text-xs uppercase tracking-[0.12em] text-[#6E625D] font-medium block">
              Variações (Cor, Tamanho, Sensação, Textura)
            </span>

            {variations.map((v, idx) => (
              <div
                key={`${v.label}-${idx}`}
                className="flex items-center justify-between bg-[#F3EFEA] px-3.5 py-2 text-xs"
              >
                <div>
                  <strong className="text-[#161110]">{v.label}:</strong>{' '}
                  <span className="text-[#4A403C]">{v.options.join(', ')}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setVariations((prev) => prev.filter((_, i) => i !== idx))}
                  className="text-[#9E1C1C]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="text"
                value={newVarLabel}
                onChange={(e) => setNewVarLabel(e.target.value)}
                placeholder="Nome (ex.: Cor)"
                className="sm:col-span-4 h-9 px-3 bg-white border border-[#D8CBBF] text-xs"
              />
              <input
                type="text"
                value={newVarOptions}
                onChange={(e) => setNewVarOptions(e.target.value)}
                placeholder="Opções separadas por vírgula (Preta, Branca)"
                className="sm:col-span-6 h-9 px-3 bg-white border border-[#D8CBBF] text-xs"
              />
              <button
                type="button"
                onClick={handleAddVariation}
                className="sm:col-span-2 h-9 bg-[#161110] text-[#FAF8F5] text-xs flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs text-[#9E1C1C] bg-[#9E1C1C]/8 border border-[#9E1C1C]/20 p-3">
              {error}
            </p>
          )}
        </div>

        <div className="sticky bottom-0 bg-[#FAF8F5] px-6 py-4 border-t border-[#E6DBD0] flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 border border-[#D8CBBF] text-xs uppercase tracking-[0.1em] text-[#282120]"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="px-6 py-2.5 bg-[#5C0A0A] text-[#FAF8F5] text-xs font-medium uppercase tracking-[0.12em] hover:bg-[#3F0606] flex items-center gap-2 disabled:opacity-60"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Salvar Produto</span>
          </button>
        </div>
      </form>
    </div>
  );
};
