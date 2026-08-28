import React from 'react';
import { Building2, MapPin, Users, Phone, Mail, Navigation } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDistance } from '../../utils/geo';

export const CsiHostsDirectoryView: React.FC = () => {
  const { locations, placements } = useApp();

  const hostLocations = locations.filter((l) => l.host_id !== 'host-school');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Host Partners Directory</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Directory of approved corporate and community placement facilities, GPS bounds, and supervisor contacts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {hostLocations.map((loc) => {
          const placedInterns = placements.filter((p) => p.host_id === loc.host_id);

          return (
            <div
              key={loc.location_id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4 hover:border-slate-300 hover:shadow-md transition flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="p-3 rounded-2xl bg-teal-50 text-teal-700">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-teal-100 text-teal-900">
                    {placedInterns.length} Interns Assigned
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-base text-slate-900">{loc.host_name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{loc.address}</span>
                  </p>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-slate-400">Allowed GPS Radius</span>
                    <span className="font-bold text-teal-800">{formatDistance(loc.radius_meters)}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="text-slate-400">Coordinates</span>
                    <span className="font-mono text-[11px] text-slate-700">
                      {loc.latitude.toFixed(4)}, {loc.longitude.toFixed(4)}
                    </span>
                  </div>
                </div>

                {/* Assigned Interns list */}
                {placedInterns.length > 0 && (
                  <div className="space-y-1 text-xs">
                    <p className="font-bold text-slate-700 text-[11px] uppercase tracking-wider">
                      Assigned Interns
                    </p>
                    <div className="space-y-1">
                      {placedInterns.map((intern) => (
                        <div
                          key={intern.placement_id}
                          className="flex items-center justify-between p-1.5 rounded-lg bg-slate-50 text-[11px]"
                        >
                          <span className="font-bold text-slate-800">{intern.student_name}</span>
                          <span className="text-slate-500">{intern.position}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
