import React, { useMemo, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import Modal from './Modal';

/**
 * Shared driver-assignment picker.
 * Backend only accepts drivers that are Approved AND online, so offline
 * drivers are shown disabled with a reason instead of failing on tap
 * (which made the Approve button look broken).
 * When `requiredVehicleType` is set (booking's cab type), only drivers
 * whose registered vehicle matches are listed — cross-type assignment is
 * also rejected by the backend.
 */
const AssignDriverDialog = ({ open, onClose, drivers = [], isPending, pendingDriverId, onSelect, requiredVehicleType = null }) => {
  const [search, setSearch] = useState('');

  const requiredId = requiredVehicleType?._id || requiredVehicleType || null;
  const requiredName = requiredVehicleType?.name || null;
  const eligibleDrivers = useMemo(() => {
    if (!requiredId) return drivers;
    return drivers.filter((d) => {
      const typeId = d.vehicleType?._id || d.vehicleType;
      return typeId && typeId.toString() === requiredId.toString();
    });
  }, [drivers, requiredId]);

  const { online, list } = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? eligibleDrivers.filter((d) =>
          `${d.user?.name || ''} ${d.vehicleBrand || ''} ${d.vehicleModel || ''} ${d.vehicleNumber || ''}`
            .toLowerCase()
            .includes(q)
        )
      : [...eligibleDrivers];
    // Online drivers first so the working choices are on top.
    filtered.sort((a, b) => Number(b.isOnline || false) - Number(a.isOnline || false));
    return { online: eligibleDrivers.filter((d) => d.isOnline).length, list: filtered };
  }, [eligibleDrivers, search]);

  const close = () => {
    setSearch('');
    onClose();
  };

  return (
    <Modal isOpen={open} onClose={close} title="Assign Driver" maxWidth="max-w-md">
      <div className="space-y-3">
        <p className="font-editorial-body text-xs text-ed-ink-soft">
          <span className="font-semibold text-emerald-700">{online} online</span> · only online drivers can be assigned{requiredName ? ` · only ${requiredName} drivers shown` : ''}
        </p>
        {eligibleDrivers.length > 3 && (
          <div className="flex items-center gap-2 rounded-[6px] border border-ed-rule bg-white px-3 py-2">
            <Search size={15} className="text-ed-ink-soft/60 shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, vehicle…"
              className="min-w-0 flex-1 bg-transparent font-editorial-body text-sm text-ed-ink outline-none placeholder:text-ed-ink-soft/50"
            />
          </div>
        )}
        {eligibleDrivers.length === 0 ? (
          <p className="font-editorial-body text-sm text-ed-ink-soft/70 text-center py-6">{requiredName ? `No ${requiredName} drivers available` : 'No approved drivers available'}</p>
        ) : list.length === 0 ? (
          <p className="font-editorial-body text-sm text-ed-ink-soft/70 text-center py-6">No drivers match “{search}”</p>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
            {list.map((driver) => {
              const enabled = !!driver.isOnline;
              const busy = isPending && pendingDriverId === driver._id;
              return (
                <button
                  key={driver._id}
                  onClick={() => enabled && onSelect(driver._id)}
                  disabled={!enabled || isPending}
                  title={enabled ? `Assign ${driver.user?.name || 'driver'}` : 'Offline — cannot assign'}
                  className={`w-full flex items-center gap-3 p-3 rounded-[8px] border text-left transition min-w-0 ${
                    enabled
                      ? 'bg-white border-ed-rule hover:border-ed-wine/40 hover:bg-ed-parchment active:scale-[0.99]'
                      : 'bg-ed-parchment/50 border-ed-rule opacity-60 cursor-not-allowed'
                  } disabled:cursor-wait`}
                >
                  <div className={`w-10 h-10 rounded-full border flex items-center justify-center flex-shrink-0 ${
                    enabled ? 'bg-ed-wine/[0.08] border-ed-wine/25' : 'bg-ed-parchment border-ed-rule'
                  }`}>
                    <span className={`font-semibold text-sm ${enabled ? 'text-ed-wine' : 'text-ed-ink-soft/60'}`}>
                      {driver.user?.name?.charAt(0)?.toUpperCase() || 'D'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-editorial-body text-sm font-semibold text-ed-ink truncate">{driver.user?.name || 'N/A'}</p>
                    <p className="font-editorial-body text-xs text-ed-ink-soft/70 truncate">
                      {[driver.vehicleBrand, driver.vehicleModel].filter(Boolean).join(' ') || driver.vehicleType?.name || 'N/A'}
                      {driver.vehicleNumber ? ` · ${driver.vehicleNumber}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {busy ? (
                      <Loader2 size={15} className="animate-spin text-ed-wine" />
                    ) : (
                      <>
                        <span className={`w-2 h-2 rounded-full ${enabled ? 'bg-ed-live' : 'bg-ed-ink-soft/40'}`} />
                        <span className="font-editorial-body text-[11px] text-ed-ink-soft/70">{enabled ? 'Online' : 'Offline'}</span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default AssignDriverDialog;
