import React, { useState, useRef } from 'react';
import { Palette, Sparkles, Check, Save, Upload, Image as ImageIcon, Trash2, RefreshCw, HelpCircle, Eye } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { applyBrandingTheme } from '../../utils/colorTheme';

export const AdminSchoolBrandingView: React.FC = () => {
  const { branding, updateBranding } = useApp();

  const [applicationName, setApplicationName] = useState(
    branding?.application_name || 'School Activity & Internship Management Platform'
  );
  const [schoolName, setSchoolName] = useState(
    branding?.school_name || 'St. Lawrence Academy & Vocational High School'
  );
  const [logoUrl, setLogoUrl] = useState(branding?.logo_url || '');
  const [tagline, setTagline] = useState(
    branding?.tagline || 'Excellence in Vocational Training & Internship Monitoring'
  );
  const [primaryColor, setPrimaryColor] = useState(branding?.primary_color || '#0f766e');
  const [secondaryColor, setSecondaryColor] = useState(branding?.secondary_color || '#0369a1');
  const [contactEmail, setContactEmail] = useState(branding?.contact_email || 'support@lawrence.edu');
  const [contactPhone, setContactPhone] = useState(branding?.contact_phone || '+1 (555) 234-8900');
  const [footerText, setFooterText] = useState(
    branding?.footer_text || '© 2026 St. Lawrence Academy. All rights reserved.'
  );

  const [isUploading, setIsUploading] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (branding) {
      setApplicationName(branding.application_name || 'School Activity & Internship Management Platform');
      setSchoolName(branding.school_name || 'St. Lawrence Academy & Vocational High School');
      setLogoUrl(branding.logo_url || '');
      setTagline(branding.tagline || 'Excellence in Vocational Training & Internship Monitoring');
      setPrimaryColor(branding.primary_color || '#0f766e');
      setSecondaryColor(branding.secondary_color || '#0369a1');
      setContactEmail(branding.contact_email || 'support@lawrence.edu');
      setContactPhone(branding.contact_phone || '+1 (555) 234-8900');
      setFooterText(branding.footer_text || '© 2026 St. Lawrence Academy. All rights reserved.');
    }
  }, [branding]);

  // Handle image upload with Base64 encoding
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Mohon pilih file gambar yang valid (PNG, JPG, SVG, WebP).');
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      alert('Ukuran file logo maksimal 3MB.');
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setLogoUrl(base64);
      setIsUploading(false);
    };
    reader.onerror = () => {
      alert('Gagal memproses file gambar.');
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setLogoUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateBranding({
      application_name: applicationName,
      school_name: schoolName,
      logo_url: logoUrl,
      tagline,
      primary_color: primaryColor,
      secondary_color: secondaryColor,
      contact_email: contactEmail,
      contact_phone: contactPhone,
      footer_text: footerText,
    });
    applyBrandingTheme(primaryColor, secondaryColor);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3500);
  };

  const handlePrimaryColorChange = (newColor: string) => {
    setPrimaryColor(newColor);
    applyBrandingTheme(newColor, secondaryColor);
  };

  const handleSecondaryColorChange = (newColor: string) => {
    setSecondaryColor(newColor);
    applyBrandingTheme(primaryColor, newColor);
  };

  const handlePresetSelect = (hex: string) => {
    setPrimaryColor(hex);
    applyBrandingTheme(hex, secondaryColor);
  };

  const presetColors = [
    { name: 'Forest Teal', hex: '#0f766e' },
    { name: 'Deep Indigo', hex: '#3730a3' },
    { name: 'Classic Slate', hex: '#1e293b' },
    { name: 'Crimson Rose', hex: '#be123c' },
    { name: 'Emerald Green', hex: '#047857' },
    { name: 'Royal Blue', hex: '#1d4ed8' },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <Palette className="w-5 h-5 text-teal-600" />
          <span>School Branding & Visual Identity</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Kustomisasi identitas instansi, logo sekolah, warna tema aplikasi, dan teks informasi kontak.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-6">
        <form onSubmit={handleSave} className="space-y-6 text-xs">
          
          {/* Logo Management Section */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-teal-600" />
                  <span>Logo Sekolah & Lambang Lembaga</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Logo akan ditampilkan pada Navbar, Sidebar, Halaman Login, serta Kop Laporan & Sertifikat.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pt-2">
              {/* Logo Preview Box */}
              <div className="relative w-24 h-24 rounded-2xl border-2 border-dashed border-slate-300 bg-white flex items-center justify-center overflow-hidden shadow-xs shrink-0 group">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="School Logo"
                    className="w-full h-full object-contain p-2"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-400 p-2 text-center">
                    <ImageIcon className="w-8 h-8 stroke-[1.5]" />
                    <span className="text-[9px] font-semibold mt-1">Belum Ada Logo</span>
                  </div>
                )}
              </div>

              {/* Action Buttons & File Input */}
              <div className="space-y-2.5 flex-1">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageFileChange}
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs transition cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploading ? 'Memproses...' : logoUrl ? 'Ganti Logo Sekolah' : 'Upload Logo Baru'}</span>
                  </button>

                  {logoUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Logo</span>
                    </button>
                  )}
                </div>

                <div className="text-[11px] text-slate-400 space-y-0.5">
                  <p>• Format didukung: PNG, JPG, WebP, SVG transparan.</p>
                  <p>• Rekomendasi dimensi: Kotak (1:1) minimal 256x256 pixel.</p>
                </div>
              </div>
            </div>

            {/* Direct URL input fallback */}
            <div className="pt-2 border-t border-slate-200/60">
              <label className="block font-semibold text-slate-700 mb-1 text-[11px]">
                Atau Masukkan URL Logo Eksternal (Opsional):
              </label>
              <input
                type="url"
                placeholder="https://example.com/school-logo.png"
                value={logoUrl.startsWith('data:') ? '' : logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* School Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Nama Instansi / Sekolah *</label>
              <input
                type="text"
                required
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Judul / Nama Aplikasi *</label>
              <input
                type="text"
                required
                value={applicationName}
                onChange={(e) => setApplicationName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Slogan / Tagline Lembaga</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          {/* Color Palettes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Warna Utama (Primary Color) *</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => handlePrimaryColorChange(e.target.value)}
                  className="w-10 h-9 p-1 rounded-lg border border-slate-200 cursor-pointer"
                />
                <input
                  type="text"
                  value={primaryColor}
                  onChange={(e) => handlePrimaryColorChange(e.target.value)}
                  className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Warna Sekunder (Secondary Color)</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={secondaryColor}
                  onChange={(e) => handleSecondaryColorChange(e.target.value)}
                  className="w-10 h-9 p-1 rounded-lg border border-slate-200 cursor-pointer"
                />
                <input
                  type="text"
                  value={secondaryColor}
                  onChange={(e) => handleSecondaryColorChange(e.target.value)}
                  className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-800"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-2">Preset Warna Siap Pakai</label>
            <div className="flex flex-wrap gap-2">
              {presetColors.map((col) => (
                <button
                  type="button"
                  key={col.hex}
                  onClick={() => handlePresetSelect(col.hex)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                    primaryColor.toLowerCase() === col.hex.toLowerCase()
                      ? 'border-slate-800 bg-slate-900 text-white'
                      : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: col.hex }} />
                  <span>{col.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Theme Live Preview Box */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 flex items-center gap-1.5 text-xs">
                <Eye className="w-4 h-4 text-teal-600" />
                Preview Tampilan Warna Langsung di UI
              </span>
              <span className="text-[11px] text-slate-500 font-mono">
                Warna berubah seketika di seluruh halaman
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 p-3 bg-white rounded-lg border border-slate-200/70">
              <button
                type="button"
                className="px-3.5 py-2 rounded-xl bg-teal-700 text-white font-bold text-xs shadow-xs hover:bg-teal-800 transition"
              >
                Tombol Utama
              </button>
              <button
                type="button"
                className="px-3.5 py-2 rounded-xl border border-teal-600 text-teal-700 font-bold text-xs hover:bg-teal-50 transition"
              >
                Tombol Outline
              </button>
              <span className="px-2.5 py-1 rounded-full bg-teal-100 text-teal-800 font-bold text-[11px]">
                Badge Status Aktif
              </span>
              <span className="text-xs font-bold text-teal-700">
                Teks Beraksen Tema
              </span>
            </div>
          </div>

          {/* Contact Details & Footer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Email Layanan / Helpdesk</label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Telepon Kantor / Sekretariat</label>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Teks Footer Hak Cipta</label>
            <input
              type="text"
              value={footerText}
              onChange={(e) => setFooterText(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
            />
          </div>

          {/* Live Preview Card */}
          <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
            <span className="text-[10px] uppercase font-bold text-slate-400">Live Preview Header & Navbar</span>
            <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Logo"
                    className="w-9 h-9 object-contain rounded-lg border border-slate-100 p-0.5"
                  />
                ) : (
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-sm shadow-xs"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {schoolName.charAt(0)}
                  </div>
                )}
                <div>
                  <p className="font-bold text-xs text-slate-900">{applicationName}</p>
                  <p className="text-[10px] text-slate-500 font-medium">{schoolName}</p>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-1 rounded-md text-white shadow-xs" style={{ backgroundColor: primaryColor }}>
                Aktif
              </span>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            {savedSuccess ? (
              <span className="text-xs text-emerald-700 font-bold flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>Branding & Logo berhasil diperbarui!</span>
              </span>
            ) : <div />}

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-xs transition flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan Branding</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
