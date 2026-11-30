import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage';
import { useAccessibleDialog } from '../../../shared/hooks/useAccessibleDialog';
import {
  primaryActionButtonClass,
  secondaryActionButtonClass,
} from '../../../shared/styles/controlClasses';

/**
 * @typedef {import('../../../shared/types/api').Supplier} Supplier
 * @typedef {import('../../../shared/types/api').SupplierPayload} SupplierPayload
 * @typedef {{commercialName: string, phone: string, email: string, ubigeoCode: string, ruc: string, address: string}} SupplierFormState
 * @typedef {keyof SupplierFormState} SupplierFormField
 */

/** @type {SupplierFormState} */
const emptyFormState = {
 commercialName: '',
 phone: '',
 email: '',
 ubigeoCode: '',
 ruc: '',
 address: '',
};

/** @param {Supplier | null} supplier */
const createInitialFormState = (supplier) => supplier
 ? {
     commercialName: supplier.commercialName || '',
     phone: supplier.phone || '',
     email: supplier.email || '',
     ubigeoCode: supplier.ubigeoCode || '',
     ruc: supplier.ruc || '',
     address: supplier.address || '',
   }
 : { ...emptyFormState };

/**
 * @param {{
 *   isOpen: boolean,
 *   onClose: () => void,
 *   onSave: (payload: SupplierPayload) => void | Promise<void>,
 *   supplierToEdit: Supplier | null
 * }} props
 */
export const SupplierModal = ({ isOpen, onClose, onSave, supplierToEdit }) => {
 const [formData, setFormData] = useState(() => createInitialFormState(supplierToEdit));
 const [errors, setErrors] = useState(/** @type {Partial<Record<SupplierFormField, string>>} */ ({}));
 const [touched, setTouched] = useState(/** @type {Partial<Record<SupplierFormField, boolean>>} */ ({}));
 const [saving, setSaving] = useState(false);
 const [submitError, setSubmitError] = useState('');
 const savingRef = useRef(false);
 const dialogRef = useAccessibleDialog(isOpen, onClose);

 useEffect(() => {
   if (!isOpen) return;
   setFormData(createInitialFormState(supplierToEdit));
   setErrors({});
   setTouched({});
   setSubmitError('');
   setSaving(false);
   savingRef.current = false;
 }, [isOpen, supplierToEdit]);

  /** @param {SupplierFormField} name @param {string} value */
  const validateField = (name, value) => {
    let errorMsg = '';
    const trimmedValue = value.trim();
    
    if (name === 'commercialName') {
      if (!trimmedValue) {
        errorMsg = 'El nombre comercial es obligatorio.';
      }
    }
    if (name === 'ruc') {
      if (!/^\d{11}$/.test(trimmedValue)) {
        errorMsg = 'El RUC debe contener exactamente 11 dígitos.';
      }
    }
    if (name === 'email') {
      if (trimmedValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)) {
        errorMsg = 'Formato de correo inválido.';
      }
    }
    if (name === 'phone') {
      if (!/^\d{9}$/.test(trimmedValue)) {
        errorMsg = 'El teléfono debe contener exactamente 9 dígitos.';
      }
    }
    if (name === 'ubigeoCode' && trimmedValue && !/^\d{6}$/.test(trimmedValue)) {
      errorMsg = 'El código de ubigeo debe contener exactamente 6 dígitos.';
    }
    if (name === 'address' && trimmedValue && trimmedValue.length < 5) {
      errorMsg = 'La dirección debe tener al menos 5 caracteres.';
    }

    return errorMsg;
  };

  /** @param {import('react').ChangeEvent<HTMLInputElement>} e */
  const handleChange = (e) => {
    const name = /** @type {SupplierFormField} */ (e.target.name);
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setTouched((prev) => ({ ...prev, [name]: true }));
    const fieldError = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: fieldError }));
    setSubmitError('');
  };

  const validateAll = () => {
    /** @type {Partial<Record<SupplierFormField, string>>} */
    const newErrors = {};
    /** @type {SupplierFormField[]} */
    const fields = ['commercialName', 'phone', 'email', 'ubigeoCode', 'ruc', 'address'];
    fields.forEach((key) => {
      const err = validateField(key, formData[key]);
      if (err) newErrors[key] = err;
    });

    setErrors(newErrors);
    setTouched({
      commercialName: true,
      phone: true,
      email: true,
      ubigeoCode: true,
      ruc: true,
      address: true,
    });

    return Object.keys(newErrors).length === 0;
  };

  /** @param {import('react').FormEvent<HTMLFormElement>} e */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (savingRef.current || !validateAll()) return;

    savingRef.current = true;
    setSaving(true);
    setSubmitError('');
    try {
      await onSave(formData);
    } catch (error) {
      setSubmitError(getApiErrorMessage(error, 'No se pudo guardar el proveedor. Verifica los datos e inténtalo nuevamente.'));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="supplier-modal-title"
        tabIndex={-1}
        className="max-h-[92vh] overflow-y-auto bg-white rounded-xl shadow-2xl w-full max-w-2xl border border-gray-100"
      >
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
          <h2 id="supplier-modal-title" className="text-base font-bold text-gray-800">
            {supplierToEdit ? 'Editar Proveedor' : 'Crear Nuevo Proveedor'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Cerrar formulario de proveedor" className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {submitError && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {submitError}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="supplier-commercial-name" className="block text-xs font-bold text-gray-700 mb-1">Nombre Comercial</label>
              <input
                id="supplier-commercial-name"
                type="text"
                name="commercialName"
                value={formData.commercialName}
                onChange={handleChange}
                aria-invalid={Boolean(touched.commercialName && errors.commercialName)}
                aria-describedby={touched.commercialName && errors.commercialName ? 'supplier-commercial-name-error' : undefined}
                className={`w-full text-xs p-2.5 rounded-lg border ${
                  touched.commercialName && errors.commercialName ? 'border-red-500 bg-red-50' : 'border-gray-200'
                } focus:outline-none focus:border-[#609b2e]`}
              />
              {touched.commercialName && errors.commercialName && (
                <p id="supplier-commercial-name-error" className="text-[10px] font-bold text-red-500 mt-1">{errors.commercialName}</p>
              )}
            </div>
            <div>
              <label htmlFor="supplier-ruc" className="block text-xs font-bold text-gray-700 mb-1">RUC *</label>
              <input
                id="supplier-ruc"
                type="text"
                name="ruc"
                inputMode="numeric"
                maxLength={11}
                required
                value={formData.ruc}
                onChange={handleChange}
                aria-invalid={Boolean(touched.ruc && errors.ruc)}
                aria-describedby={touched.ruc && errors.ruc ? 'supplier-ruc-error' : undefined}
                className={`w-full text-xs p-2.5 rounded-lg border ${
                  touched.ruc && errors.ruc ? 'border-red-500 bg-red-50' : 'border-gray-200'
                } focus:outline-none focus:border-[#609b2e]`}
              />
              {touched.ruc && errors.ruc && (
                <p id="supplier-ruc-error" className="text-[10px] font-bold text-red-500 mt-1">{errors.ruc}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="supplier-phone" className="block text-xs font-bold text-gray-700 mb-1">Teléfono *</label>
              <input
                id="supplier-phone"
                type="tel"
                name="phone"
                inputMode="numeric"
                maxLength={9}
                required
                value={formData.phone}
                onChange={handleChange}
                aria-invalid={Boolean(touched.phone && errors.phone)}
                aria-describedby={touched.phone && errors.phone ? 'supplier-phone-error' : undefined}
                className={`w-full text-xs p-2.5 rounded-lg border ${
                  touched.phone && errors.phone ? 'border-red-500 bg-red-50' : 'border-gray-200'
                } focus:outline-none focus:border-[#609b2e]`}
              />
              {touched.phone && errors.phone && (
                <p id="supplier-phone-error" className="text-[10px] font-bold text-red-500 mt-1">{errors.phone}</p>
              )}
            </div>
            <div>
              <label htmlFor="supplier-email" className="block text-xs font-bold text-gray-700 mb-1">Email</label>
              <input
                id="supplier-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                aria-invalid={Boolean(touched.email && errors.email)}
                aria-describedby={touched.email && errors.email ? 'supplier-email-error' : undefined}
                className={`w-full text-xs p-2.5 rounded-lg border ${
                  touched.email && errors.email ? 'border-red-500 bg-red-50' : 'border-gray-200'
                } focus:outline-none focus:border-[#609b2e]`}
              />
              {touched.email && errors.email && (
                <p id="supplier-email-error" className="text-[10px] font-bold text-red-500 mt-1">{errors.email}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="supplier-ubigeo" className="block text-xs font-bold text-gray-700 mb-1">Código Ubigeo</label>
              <input
                id="supplier-ubigeo"
                type="text"
                name="ubigeoCode"
                value={formData.ubigeoCode}
                onChange={handleChange}
                aria-invalid={Boolean(touched.ubigeoCode && errors.ubigeoCode)}
                aria-describedby={touched.ubigeoCode && errors.ubigeoCode ? 'supplier-ubigeo-error' : undefined}
                className={`w-full text-xs p-2.5 rounded-lg border ${
                  touched.ubigeoCode && errors.ubigeoCode ? 'border-red-500 bg-red-50' : 'border-gray-200'
                } focus:outline-none focus:border-[#609b2e]`}
              />
              {touched.ubigeoCode && errors.ubigeoCode && (
                <p id="supplier-ubigeo-error" className="text-[10px] font-bold text-red-500 mt-1">{errors.ubigeoCode}</p>
              )}
            </div>
            <div>
              <label htmlFor="supplier-address" className="block text-xs font-bold text-gray-700 mb-1">Dirección</label>
              <input
                id="supplier-address"
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                aria-invalid={Boolean(touched.address && errors.address)}
                aria-describedby={touched.address && errors.address ? 'supplier-address-error' : undefined}
                className={`w-full text-xs p-2.5 rounded-lg border ${
                  touched.address && errors.address ? 'border-red-500 bg-red-50' : 'border-gray-200'
                } focus:outline-none focus:border-[#609b2e]`}
              />
              {touched.address && errors.address && (
                <p id="supplier-address-error" className="text-[10px] font-bold text-red-500 mt-1">{errors.address}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className={secondaryActionButtonClass}
            >
              Descartar cambios
            </button>
            <button
              type="submit"
              disabled={saving}
              className={primaryActionButtonClass}
            >
              {saving ? 'Guardando...' : supplierToEdit ? 'Guardar Cambios' : 'Crear Proveedor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
