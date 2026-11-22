import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useAccessibleDialog } from '../../../shared/hooks/useAccessibleDialog';
import {
  createInitialPersonFormState,
  getPersonFormFields,
  getPersonServerErrorMessage,
  validatePersonField,
} from '../utils/personForm';
import { PERSON_ROLES } from '../../../shared/constants/domain';
import {
  primaryActionButtonClass,
  secondaryActionButtonClass,
} from '../../../shared/styles/controlClasses';

/**
 * @typedef {import('../../../shared/types/api').Person} Person
 * @typedef {import('../../../shared/types/api').PersonPayload} PersonPayload
 * @typedef {import('../utils/personForm').PersonFormField} PersonFormField
 */

/**
 * @param {{
 *   isOpen: boolean,
 *   onClose: () => void,
 *   onSave: (payload: PersonPayload) => void | Promise<void>,
 *   personToEdit: Person | null
 * }} props
 */
export const CustomerModal = ({ isOpen, onClose, onSave, personToEdit }) => {
  const [formData, setFormData] = useState(() => createInitialPersonFormState(personToEdit));
  const [touched, setTouched] = useState(/** @type {Partial<Record<PersonFormField, boolean>>} */ ({}));
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);
  const isEditing = Boolean(personToEdit);
  const savingRef = useRef(false);
  const dialogRef = useAccessibleDialog(isOpen, onClose);

  useEffect(() => {
    if (!isOpen) return;
    setFormData(createInitialPersonFormState(personToEdit));
    setTouched({});
    setSubmitError('');
    setSaving(false);
    savingRef.current = false;
  }, [isOpen, personToEdit]);

  if (!isOpen) return null;

  const fieldNames = getPersonFormFields(isEditing);
  /** @type {Partial<Record<PersonFormField, string>>} */
  const errors = Object.fromEntries(
    fieldNames.map((field) => [
      field,
      validatePersonField(field, formData[field] || '', formData.document_type),
    ]),
  );

  /** @param {import('react').ChangeEvent<HTMLInputElement | HTMLSelectElement>} event */
  const handleChange = (event) => {
    const name = /** @type {PersonFormField} */ (event.target.name);
    const { value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setTouched((current) => ({ ...current, [name]: true }));
    setSubmitError('');
  };

  /** @param {import('react').FormEvent<HTMLFormElement>} event */
  const handleSubmit = async (event) => {
    event.preventDefault();
    setTouched(Object.fromEntries(fieldNames.map((field) => [field, true])));

    if (savingRef.current || fieldNames.some((field) => errors[field])) return;

    const { password, ...personData } = formData;
    const payload = isEditing ? personData : { ...personData, password };

    savingRef.current = true;
    setSaving(true);
    setSubmitError('');
    try {
      await onSave(payload);
    } catch (error) {
      console.error('Error al guardar persona:', error);
      setSubmitError(getPersonServerErrorMessage(error));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  /** @param {PersonFormField} name @param {string} label @param {string} placeholder @param {string} [type] */
  const renderInput = (name, label, placeholder, type = 'text') => (
    <div key={name}>
      <label htmlFor={`person-${name}`} className="mb-1 block text-xs font-bold text-gray-700">
        {label}
      </label>
      <input
        id={`person-${name}`}
        name={name}
        type={type}
        inputMode={name === 'phone' ? 'numeric' : undefined}
        maxLength={name === 'phone' ? 9 : undefined}
        pattern={name === 'phone' ? '9[0-9]{8}' : undefined}
        required={['ubigeo_code', 'name', 'last_name', 'document_number'].includes(name) || (name === 'password' && !isEditing)}
        value={formData[name] || ''}
        onChange={handleChange}
        placeholder={placeholder}
        autoComplete={name === 'password' ? 'new-password' : 'off'}
        aria-invalid={Boolean(touched[name] && errors[name])}
        aria-describedby={touched[name] && errors[name] ? `person-${name}-error` : undefined}
        className={`w-full rounded-lg border px-3 py-2.5 text-xs outline-none focus:border-[#609b2e] ${
          touched[name] && errors[name] ? 'border-red-500 bg-red-50' : 'border-gray-200'
        }`}
      />
      {touched[name] && errors[name] && (
        <p id={`person-${name}-error`} className="mt-1 text-[10px] font-semibold text-red-600">{errors[name]}</p>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="person-modal-title"
        tabIndex={-1}
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-gray-100 bg-white shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4">
          <h2 id="person-modal-title" className="text-base font-bold text-gray-800">
            {isEditing ? 'Editar Persona' : 'Registrar Persona'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar formulario"
            className="text-gray-400 transition-colors hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {submitError && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {submitError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {renderInput('ubigeo_code', 'Ubigeo (6 dígitos)', 'Ej: 150101')}
            <div>
              <label htmlFor="person-role" className="mb-1 block text-xs font-bold text-gray-700">Rol</label>
              <select
                id="person-role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                aria-invalid={Boolean(touched.role && errors.role)}
                aria-describedby={touched.role && errors.role ? 'person-role-error' : undefined}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#609b2e]"
              >
                {PERSON_ROLES.map(({ value, label }) => (
                  <option key={value} value={value}>{value} ({label})</option>
                ))}
              </select>
            </div>
            {renderInput('name', 'Nombre', 'Ej: Juan')}
            {renderInput('last_name', 'Apellido', 'Ej: Pérez')}
            <div>
              <label htmlFor="person-document_type" className="mb-1 block text-xs font-bold text-gray-700">
                Tipo de documento
              </label>
              <select
                id="person-document_type"
                name="document_type"
                value={formData.document_type}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-[#609b2e]"
              >
                <option value="DNI">DNI</option>
                <option value="CARNET">Carnet de Extranjería</option>
              </select>
            </div>
            {renderInput('document_number', 'Número de documento', 'Ej: 74561238')}
            {renderInput('phone', 'Teléfono', 'Ej: 987654321', 'tel')}
            {renderInput('email', 'Email', 'ejemplo@correo.com', 'email')}
            {renderInput('street', 'Dirección', 'Ej: Av. Las Flores 123')}
            {!isEditing && renderInput('password', 'Contraseña', 'Mínimo 6 caracteres', 'password')}
          </div>

          <div className="flex flex-col-reverse justify-end gap-2 border-t border-gray-100 pt-4 sm:flex-row">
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
              {saving ? 'Guardando...' : isEditing ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
