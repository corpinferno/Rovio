import React, { useState } from 'react';
import { ImagePlus, RefreshCw, Trash2, X } from 'lucide-react';
import type { Language, Stop, StopPhoto } from '../types/travel';
import { TRANSLATIONS } from '../i18n/translations';
import { createId } from '../utils/geo';
import { resizeImageFileToDataUrl } from '../utils/imageResize';
import type { PlaceOption } from '../utils/search';
import { PlaceSearchInput } from './PlaceSearchInput';

interface StopModalProps {
  initialStop?: Stop | null;
  lang: Language;
  onSave: (data: {
    city: string;
    region?: string;
    country: string;
    lat: number;
    lon: number;
    note?: string;
    photos: StopPhoto[];
  }) => void;
  onClose: () => void;
}

export function StopModal({ initialStop, lang, onSave, onClose }: StopModalProps) {
  const t = TRANSLATIONS[lang];
  const [selectedPlace, setSelectedPlace] = useState<PlaceOption | null>(
    initialStop
      ? {
          name: initialStop.city,
          region: initialStop.region ?? '',
          country: initialStop.country,
          lat: initialStop.lat,
          lon: initialStop.lon,
        }
      : null
  );
  const [note, setNote] = useState(initialStop?.note ?? '');
  const [photos, setPhotos] = useState<StopPhoto[]>(initialStop?.photos ?? []);
  const [error, setError] = useState('');

  const handlePhotoAdd = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    try {
      const added: StopPhoto[] = [];
      for (const file of files) {
        const dataUrl = await resizeImageFileToDataUrl(file, 'balanced');
        added.push({ id: createId('photo'), dataUrl, caption: '' });
      }
      setPhotos((prev) => [...prev, ...added]);
    } catch {
      setError(lang === 'en' ? 'Image could not be loaded.' : 'Fotoğraf yüklenemedi.');
    }
    e.target.value = '';
  };

  const handlePhotoReplace = async (photoId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 'balanced');
      setPhotos((prev) => prev.map((p) => (p.id === photoId ? { ...p, dataUrl } : p)));
    } catch {
      setError(lang === 'en' ? 'Image could not be loaded.' : 'Fotoğraf yüklenemedi.');
    }
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlace) {
      setError(t.stopModal.errorRequired);
      return;
    }
    onSave({
      city: selectedPlace.name,
      region: selectedPlace.region || undefined,
      country: selectedPlace.country,
      lat: selectedPlace.lat,
      lon: selectedPlace.lon,
      note: note.trim() || undefined,
      photos,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl dark:bg-[#0D1E38]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#0B1D3A] dark:text-[#F0F5FC]">
            {initialStop ? t.stopModal.editTitle : t.stopModal.newTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#4D607D] hover:bg-slate-100 dark:text-[#A3B8D6] dark:hover:bg-[#1E2C33]"
            aria-label={t.common.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <PlaceSearchInput
            label={t.stopModal.locationLabel}
            value={selectedPlace}
            lang={lang}
            placeholder="Kdz. Ereğli, Zonguldak, Türkiye"
            onChange={(place) => {
              setSelectedPlace(place);
              setError('');
            }}
          />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#0B1D3A] dark:text-[#F0F5FC]">
              {t.stopModal.noteLabel}
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.stopModal.notePlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2.5 text-sm text-[#0B1D3A] outline-none focus:border-[#0B1D3A] dark:border-slate-700 dark:text-[#F0F5FC]"
            />
          </div>

          {/* Photos: Add, Replace, Remove */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-[#0B1D3A] dark:text-[#F0F5FC]">
                {t.stopModal.photosLabel(photos.length)}
              </span>
              <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#0B1D3A] hover:underline dark:text-[#FF6B3D]">
                <ImagePlus className="h-4 w-4" />
                {t.stopModal.addPhoto}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handlePhotoAdd}
                />
              </label>
            </div>
            {photos.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {photos.map((photo) => (
                  <div key={photo.id} className="group relative overflow-hidden rounded-xl">
                    <img
                      src={photo.dataUrl}
                      alt={photo.caption || selectedPlace?.name || ''}
                      referrerPolicy="no-referrer"
                      className="h-20 w-full object-cover"
                    />
                    <div className="absolute right-1 bottom-1 flex gap-1">
                      <label
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-black/65 text-white hover:bg-[#0B1D3A]"
                        title={t.stopModal.replacePhoto}
                      >
                        <RefreshCw className="h-3 w-3" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handlePhotoReplace(photo.id, e)}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setPhotos((prev) => prev.filter((p) => p.id !== photo.id))}
                        className="flex h-6 w-6 items-center justify-center rounded-md bg-black/65 text-white hover:bg-red-600"
                        aria-label={t.common.remove}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium text-[#4D607D] hover:bg-slate-100 dark:text-[#A3B8D6] dark:hover:bg-[#1E2C33]"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#0B1D3A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#142F59] dark:bg-[#FF6B3D] dark:text-white"
            >
              {t.common.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
