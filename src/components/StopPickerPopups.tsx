import React from 'react';
import { ImagePlus, RefreshCw, Trash2, X } from 'lucide-react';
import {
  TRANSPORT_TYPES,
  VEHICLE_COLORS,
  type Language,
  type TransportType,
} from '../types/travel';
import { getVehicleLabel, TRANSLATIONS } from '../i18n/translations';
import { resizeImageFileToDataUrl } from '../utils/imageResize';
import { TransportIcon, VehiclePreview } from './TransportIcon';

interface StopControlsRowProps {
  lang: Language;
  vehicle: TransportType;
  vehicleLocked?: boolean;
  color: string;
  photoUrl?: string;
  onOpenVehiclePicker: () => void;
  onOpenColorPicker: () => void;
  onPhotoChange: (dataUrl: string | undefined) => void;
  onPhotoError?: (message: string) => void;
}

export function StopControlsRow({
  lang,
  vehicle,
  vehicleLocked = true,
  color,
  photoUrl,
  onOpenVehiclePicker,
  onOpenColorPicker,
  onPhotoChange,
  onPhotoError,
}: StopControlsRowProps) {
  const t = TRANSLATIONS[lang];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 'balanced');
      onPhotoChange(dataUrl);
    } catch {
      onPhotoError?.('Fotoğraf yüklenemedi.');
    }
    e.target.value = '';
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
      {/* Vehicle picker trigger: icon-only while cycling, icon + name once selected */}
      <button
        type="button"
        onClick={onOpenVehiclePicker}
        aria-label={t.tripModal.stepVehicle}
        className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#0B1D3A] shadow-xs transition-all hover:border-[#F2542D] dark:border-[#1B3358] dark:bg-[#102442] dark:text-[#F0F5FC] ${
          vehicleLocked ? 'px-3' : 'w-11 px-0'
        }`}
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#0B1D3A]/8 text-[#0B1D3A] dark:bg-white/10 dark:text-[#FF7E52]">
          <TransportIcon type={vehicle} className="h-4 w-4" />
        </span>
        {vehicleLocked && (
          <span className="whitespace-nowrap">{getVehicleLabel(vehicle, lang)}</span>
        )}
      </button>

      {/* Color picker trigger: always swatch circle only, no name text */}
      <button
        type="button"
        onClick={onOpenColorPicker}
        aria-label={t.tripModal.stepColor}
        className="inline-flex h-10 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-xs transition-all hover:border-[#F2542D] dark:border-[#1B3358] dark:bg-[#102442]"
      >
        <span
          className="h-5 w-5 rounded-full border-2 border-white shadow-sm ring-1 ring-black/15 transition-colors duration-300"
          style={{ backgroundColor: color }}
        />
      </button>

      {/* Photo control: upload icon when empty, small thumbnail + change & remove icons when added */}
      {photoUrl ? (
        <div className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-xs dark:border-[#1B3358] dark:bg-[#102442]">
          <img
            src={photoUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="h-8 w-10 rounded-lg object-cover"
          />
          <label
            title={t.common.change}
            aria-label={t.common.change}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#0B1D3A] transition-colors hover:bg-[#EDF2F8] dark:text-[#F0F5FC] dark:hover:bg-[#16325C]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </label>
          <button
            type="button"
            onClick={() => onPhotoChange(undefined)}
            title={t.common.remove}
            aria-label={t.common.remove}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <label
          title={t.common.add}
          aria-label={t.common.add}
          className="inline-flex h-10 w-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0B1D3A] shadow-xs transition-all hover:border-[#F2542D] hover:text-[#F2542D] dark:border-[#1B3358] dark:bg-[#102442] dark:text-[#F0F5FC] dark:hover:border-[#FF6B3D] dark:hover:text-[#FF7E52]"
        >
          <ImagePlus className="h-4 w-4" />
          <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </label>
      )}
    </div>
  );
}

interface VehiclePickerModalProps {
  lang: Language;
  selectedVehicle: TransportType;
  onSelect: (type: TransportType) => void;
  onClose: () => void;
}

export function VehiclePickerModal({
  lang,
  selectedVehicle,
  onSelect,
  onClose,
}: VehiclePickerModalProps) {
  const t = TRANSLATIONS[lang];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-[#0D1E38]"
      >
        <div className="flex items-center justify-between bg-[#0B1D3A] px-5 py-3.5 text-white">
          <h3 className="text-sm font-bold">{t.tripModal.stepVehicle}</h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25"
            aria-label={t.common.close}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2 p-4">
          {TRANSPORT_TYPES.map((mode) => {
            const selected = selectedVehicle === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onSelect(mode.id)}
                className={`flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-2xl border p-2 text-xs font-semibold transition-all ${
                  selected
                    ? 'border-[#F2542D] bg-[#F2542D]/12 text-[#F2542D] dark:border-[#FF6B3D] dark:bg-[#FF6B3D]/18 dark:text-[#FF7E52]'
                    : 'border-slate-200 text-[#0B1D3A] hover:bg-[#F3F7FC] dark:border-[#1B3358] dark:text-[#F0F5FC] dark:hover:bg-[#132B4F]'
                }`}
              >
                <TransportIcon type={mode.id} className="h-5 w-5" />
                <span className="truncate text-[11px]">{getVehicleLabel(mode.id, lang)}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface ColorPickerModalProps {
  lang: Language;
  vehicle: TransportType;
  selectedColor: string;
  onSelect: (hex: string) => void;
  onClose: () => void;
}

export function ColorPickerModal({
  lang,
  vehicle,
  selectedColor,
  onSelect,
  onClose,
}: ColorPickerModalProps) {
  const t = TRANSLATIONS[lang];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-[#0D1E38]"
      >
        <div className="flex items-center justify-between bg-[#0B1D3A] px-5 py-3.5 text-white">
          <h3 className="text-sm font-bold">{t.tripModal.stepColor}</h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25"
            aria-label={t.common.close}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-4 p-4">
          <div className="grid grid-cols-6 gap-3 justify-items-center">
            {VEHICLE_COLORS.map((swatch) => {
              const active = selectedColor.toLowerCase() === swatch.hex.toLowerCase();
              return (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => onSelect(swatch.hex)}
                  aria-label={lang === 'tr' ? swatch.tr : swatch.en}
                  className={`h-9 w-9 rounded-full border-2 transition-transform hover:scale-110 ${
                    active
                      ? 'scale-110 border-[#0B1D3A] ring-2 ring-[#F2542D] dark:border-white'
                      : 'border-black/10 dark:border-white/20'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#DCE8F5]/65 p-3 dark:border-[#1B3358] dark:bg-[#09182E]">
            <VehiclePreview
              type={vehicle}
              color={selectedColor}
              className="h-24 w-full"
            />
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] w-full rounded-xl bg-[#0B1D3A] text-sm font-semibold text-white hover:bg-[#142F59] dark:bg-[#F2542D] dark:hover:bg-[#DC4824]"
          >
            {t.common.save}
          </button>
        </div>
      </div>
    </div>
  );
}
