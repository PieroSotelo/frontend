import React, { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage';
import { useAccessibleDialog } from '../../../shared/hooks/useAccessibleDialog';

const createInitialFormState = (warehouse) => ({
  name: warehouse?.name || '',
  address: warehouse?.address || '',
  ubigeoCode: warehouse?.ubigeoCode || '',
});

export const WarehouseModal = ({ isOpen, onClose, onSave, warehouseToEdit }) => {
  const [formData, setFormData] = useState(() => createInitialFormState(warehouseToEdit));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const savingRef = useRef(false);
  const dialogRef = useAccessibleDialog(isOpen, onClose);

  const validateField = (name, value) => {
    const trimmedValue = value.trim();
    if (!trimmedValue) {
      return name === 'name'
        ? 'El nombre del almacén es obligatorio.'
        : name === 'address'
          ? 'La dirección del almacén es obligatoria.'
          : 'El código de ubigeo es obligatorio.';
    }
    if (name === 'name' && trimmedValue.length < 3) {
      return 'El nombre debe tener al menos 3 caracteres.';
    }
    if (name === 'name' && trimmedValue.length > 150) {
      return 'El nombre no puede superar los 150 caracteres.';
    }
    if (name === 'address' && trimmedValue.length < 5) {
      return 'La dirección debe tener al menos 5 caracteres.';
    }
    if (name === 'address' && trimmedValue.length > 200) {
      return 'La dirección no puede superar los 200 caracteres.';
    }
    if (name === 'ubigeoCode' && !/^\d{6}$/.test(trimmedValue)) {
      return 'El código de ubigeo debe tener exactamente 6 dígitos.';
    }
    return '';
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setTouched((previous) => ({ ...previous, [name]: true }));
    setErrors((previous) => ({ ...previous, [name]: validateField(name, value) }));
    setSubmitError('');
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    setTouched((previous) => ({ ...previous, [name]: true }));
    setErrors((previous) => ({ ...previous, [name]: validateField(name, value) }));
  };

  const validateAll = () => {
    const nextErrors = Object.fromEntries(
      Object.entries(formData)
        .map(([name, value]) => [name, validateField(name, value)])
        .filter(([, error]) => error),
    );
    setErrors(nextErrors);
    setTouched({ name: true, address: true, ubigeoCode: true });
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (savingRef.current || !validateAll()) return;

    savingRef.current = true;
    setSaving(true);
    setSubmitError('');
    try {
      await onSave({
        name: formData.name.trim(),
        address: formData.address.trim(),
        ubigeoCode: formData.ubigeoCode.trim(),
      });
    } catch (error) {
      setSubmitError(getApiErrorMessage(error, 'No se pudo guardar el almacén. Verifica los datos e inténtalo nuevamente.'));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const inputClassName = (field) =>
    `w-full text-xs p-2.5 rounded-lg border ${
      touched[field] && errors[field] ? 'border-red-500 bg-red-50' : 'border-gray-200'
    } focus:outline-none focus:border-[#609b2e]`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="warehouse-modal-title"
        tabIndex={-1}
        className="w-full max-w-xl overflow-hidden rounded-xl border border-gray-100 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 id="warehouse-modal-title" className="text-base font-bold text-gray-800">
            {warehouseToEdit ? 'Editar Almacén' : 'Crear Nuevo Almacén'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {submitError && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {submitError}
            </div>
          )}

          <div>
            <label htmlFor="warehouse-name" className="mb-1 block text-xs font-bold text-gray-700">Nombre del almacén *</label>
            <input
              id="warehouse-name"
              name="name"
              type="text"
              maxLength={150}
              required
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(touched.name && errors.name)}
              aria-describedby={touched.name && errors.name ? 'warehouse-name-error' : undefined}
              className={inputClassName('name')}
            />
            {touched.name && errors.name && <p id="warehouse-name-error" className="mt-1 text-[10px] font-bold text-red-500">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="warehouse-address" className="mb-1 block text-xs font-bold text-gray-700">Dirección *</label>
            <input
              id="warehouse-address"
              name="address"
              type="text"
              maxLength={200}
              required
              value={formData.address}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(touched.address && errors.address)}
              aria-describedby={touched.address && errors.address ? 'warehouse-address-error' : undefined}
              className={inputClassName('address')}
            />
            {touched.address && errors.address && (
              <p id="warehouse-address-error" className="mt-1 text-[10px] font-bold text-red-500">{errors.address}</p>
            )}
          </div>

          <div>
            <label htmlFor="warehouse-ubigeo" className="mb-1 block text-xs font-bold text-gray-700">Código Ubigeo *</label>
            <input
              id="warehouse-ubigeo"
              name="ubigeoCode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              pattern="\d{6}"
              required
              value={formData.ubigeoCode}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(touched.ubigeoCode && errors.ubigeoCode)}
              aria-describedby={touched.ubigeoCode && errors.ubigeoCode ? 'warehouse-ubigeo-error' : undefined}
              className={inputClassName('ubigeoCode')}
            />
            <p className="mt-1 text-[10px] text-gray-500">Ingresa un código existente de 6 dígitos.</p>
            {touched.ubigeoCode && errors.ubigeoCode && (
              <p id="warehouse-ubigeo-error" className="mt-1 text-[10px] font-bold text-red-500">{errors.ubigeoCode}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
            <button type="button" onClick={onClose} className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-50">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#609b2e] px-4 py-2 text-xs font-bold text-white hover:bg-[#4d7c24] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Guardando...' : warehouseToEdit ? 'Guardar cambios' : 'Crear almacén'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
