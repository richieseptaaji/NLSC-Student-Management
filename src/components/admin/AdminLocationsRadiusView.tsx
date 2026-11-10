import React, { useState } from 'react';
import { MapPin, Plus, Edit2, Trash2, Navigation, Building2, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';
import { HostLocation } from '../../types';
import { formatDistance, getCurrentCoordinates } from '../../utils/geo';

export const AdminLocationsRadiusView: React.FC = () => {
  const { locations, saveLocation, deleteLocation, placements } = useApp();

  const [selectedLocation, setSelectedLocation] = useState<HostLocation | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [locationToDelete, setLocationToDelete] = useState<HostLocation | null>(null);

  // Form
  const [hostName, setHostName] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState(37.7749);
  const [longitude, setLongitude] = useState(-122.4194);
  const [radiusMeters, setRadiusMeters] = useState(500);

  const handleOpenCreate = () => {
    setSelectedLocation(null);
    setHostName('');
    setAddress('');
    setLatitude(37.7749);
    setLongitude(-122.4194);
    setRadiusMeters(500);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (loc: HostLocation) => {
    setSelectedLocation(loc);
    setHostName(loc.host_name || '');
    setAddress(loc.address || '');
    setLatitude(loc.latitude ?? 37.7749);
    setLongitude(loc.longitude ?? -122.4194);
    setRadiusMeters(loc.radius_meters ?? 500);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hostName.trim()) return;

    saveLocation({
      location_id: selectedLocation ? selectedLocation.location_id : `loc-${Date.now().toString().slice(-4)}`,
      host_id: selectedLocation ? selectedLocation.host_id : `host-${Date.now().toString().slice(-4)}`,
      host_name: hostName,
      location_name: selectedLocation?.location_name || `${hostName} HQ`,
      address,
      city: selectedLocation?.city || 'Central City',
      latitude: Number(latitude),
      longitude: Number(longitude),
      radius_meters: Number(radiusMeters),
      contact_person: selectedLocation?.contact_person || 'Facility Manager',
      contact_phone: selectedLocation?.contact_phone || '+1 (555) 000-0000',
      contact_email: selectedLocation?.contact_email || 'contact@host.com',
      industry: selectedLocation?.industry || 'Technology & Design',
      status: 'ACTIVE',
    });

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Geofence & Locations Engine</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Define precise GPS coordinates and custom geofence radius boundaries for physical attendance auditing.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs shadow-xs transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Workplace Geofence</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {locations.map((loc) => {
          const isSchool = loc.host_id === 'host-school';
          const assignedInterns = placements.filter((p) => p.host_id === loc.host_id).length;

          return (
            <div
              key={loc.location_id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4 hover:border-slate-300 transition flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="p-3 rounded-2xl bg-teal-50 text-teal-700">
                    {isSchool ? <Building2 className="w-6 h-6" /> : <MapPin className="w-6 h-6" />}
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    {isSchool ? 'Main Campus' : `${assignedInterns} Interns`}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-base text-slate-900">{loc.host_name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{loc.address}</p>
                </div>

                {/* Radius Visual Graphic */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
                  <div className="flex justify-between font-bold text-slate-700">
                    <span>Geofence Radius</span>
                    <span className="text-teal-700">{formatDistance(loc.radius_meters)}</span>
                  </div>

                  {/* Visual Circle Meter */}
                  <div className="relative h-12 rounded-xl bg-slate-200/60 overflow-hidden flex items-center justify-center">
                    <div
                      className="absolute rounded-full bg-teal-500/20 border border-teal-500/50 transition-all"
                      style={{
                        width: `${Math.min(100, (loc.radius_meters / 1500) * 100)}%`,
                        height: '100%',
                      }}
                    />
                    <div className="relative z-10 flex items-center gap-1 text-[11px] font-mono text-slate-700 font-bold">
                      <Navigation className="w-3 h-3 text-teal-700" />
                      <span>
                        {loc.latitude.toFixed(4)}, {loc.longitude.toFixed(4)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  onClick={() => handleOpenEdit(loc)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold text-xs hover:bg-slate-50 flex items-center gap-1.5"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Geofence</span>
                </button>
                {!isSchool && (
                  <button
                    onClick={() => setLocationToDelete(loc)}
                    className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                    title="Remove location"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setIsModalOpen(false)}
          title={selectedLocation ? 'Edit Geofence Location' : 'Add New Host Location'}
          subtitle="Configure GPS coordinates and tolerance perimeter"
          maxWidth="lg"
        >
          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Host / Facility Name *</label>
              <input
                type="text"
                required
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                placeholder="e.g. Apex Innovation Labs - Campus A"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Physical Street Address *</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 500 Howard St, San Francisco, CA"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="pt-1">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-slate-700">GPS Coordinates *</span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const coords = await getCurrentCoordinates();
                      setLatitude(Number(coords.latitude.toFixed(6)));
                      setLongitude(Number(coords.longitude.toFixed(6)));
                    } catch (err: any) {
                      alert(err.message || 'Gagal membaca koordinat GPS perangkat');
                    }
                  }}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-bold flex items-center gap-1 transition"
                >
                  <Navigation className="w-3 h-3 text-teal-700" />
                  <span>Ambil GPS Saya Saat Ini</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Latitude *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={latitude}
                    onChange={(e) => setLatitude(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Longitude *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={longitude}
                    onChange={(e) => setLongitude(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between font-bold text-slate-700 mb-1">
                <span>Allowed Radius Limit:</span>
                <span className="text-teal-700 font-extrabold">{radiusMeters} Meters</span>
              </div>
              <input
                type="range"
                min="50"
                max="3000"
                step="25"
                value={radiusMeters}
                onChange={(e) => setRadiusMeters(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold shadow-xs transition"
              >
                Save Geofence
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* In-app Delete Confirmation Modal */}
      {locationToDelete && (
        <Modal
          isOpen={true}
          onClose={() => setLocationToDelete(null)}
          title="Konfirmasi Hapus Lokasi"
          subtitle={`Lokasi: ${locationToDelete.host_name}`}
          maxWidth="sm"
        >
          <div className="space-y-4 text-xs">
            <p className="text-slate-600">
              Apakah Anda yakin ingin menghapus lokasi <strong>{locationToDelete.host_name}</strong>? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setLocationToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold cursor-pointer hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteLocation(locationToDelete.location_id);
                  setLocationToDelete(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
              >
                Hapus Lokasi
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
