import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useAccessibleDialog } from '../../../shared/hooks/useAccessibleDialog';

const initialFormState = {
  ubigeo_code: '',
  name: '',
  last_name: '',
  document_type: 'DNI',
  document_number: '',
  phone: '',
  email: '',
  role: 'CLI',
  street: '',
  password: '',
  state: 'A',
};

const createInitialFormState = (person) => person
  ? {
      ...initialFormState,
      ubigeo_code: person.ubigeo_code ?? person.ubigeoCode ?? '',
      name: person.name ?? '',
      last_name: person.last_name ?? person.lastName ?? '',
      document_type: person.document_type ?? person.documentType ?? 'DNI',
      document_number: person.document_number ?? person.documentNumber ?? '',
      phone: person.phone ?? '',
      email: person.email ?? '',
      role: person.role ?? 'CLI',
      street: person.street ?? '',
      state: person.state ?? 'A',
      password: '',
    }
  : initialFormState;

const namePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
const streetPattern = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s.,#-]+$/;

const validateField = (name, value, documentType) => {
  const trimmedValue = value.trim();

  if (name === 'ubigeo_code' && !/^\d{6}$/.test(trimmedValue)) {
    return 'El Ubigeo es requerido y debe tener exactamente 6 dígitos.';
  }
  if (name === 'name' || name === 'last_name') {
    const label = name === 'name' ? 'nombre' : 'apellido';
    if (trimmedValue.length < 2) return `El ${label} debe tener al menos 2 caracteres.`;
    if (!namePattern.test(trimmedValue)) return `El ${label} solo puede contener letras y espacios.`;
  }
  if (name === 'document_number') {
    const length = documentType === 'DNI' ? 8 : 12;
    const documentLabel = documentType === 'DNI' ? 'DNI' : 'Carnet de Extranjería';
    if (!/^\d+$/.test(trimmedValue)) return 'El número de documento solo puede contener números.';
    if (trimmedValue.length !== length) return `${documentLabel} debe tener exactamente ${length} números.`;
  }
  if (name === 'phone' && trimmedValue && !/^9\d{8}$/.test(trimmedValue)) {
    return 'El teléfono debe tener 9 dígitos y comenzar con 9.';
  }
  if (name === 'email' && trimmedValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)) {
    return 'Debe ingresar un correo electrónico válido.';
  }
  if (name === 'street' && trimmedValue) {
    if (trimmedValue.length < 2) return 'La dirección debe tener al menos 2 caracteres.';
    if (!streetPattern.test(trimmedValue)) {
      return 'La dirección solo puede contener letras, números, espacios y los caracteres ., #, -.';
    }
  }
  if (name === 'password' && value.length < 6) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }

  return '';
};

const getServerErrorMessage = (error) => {
  const data = error?.response?.data;
  const responseText = typeof data === 'string'
    ? data
    : data && typeof data === 'object'
      ? Object.entries(data).map(([key, value]) => `${key} ${JSON.stringify(value)}`).join(' ')
      : '';
  const message = data?.message ?? data?.detail ?? data?.error ?? (typeof data === 'string' ? data : '');
  const normalizedText = `${responseText} ${error?.message || ''}`
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  const isDuplicate =
    /\b(duplicate|duplicad|already exists|already registered|already in use|already taken|ya existe|ya se encuentra registrado|ya esta registrado|ya registrado|unique constraint|unique violation|must be unique|e11000|23505|er dup entry)\b/.test(
      normalizedText,
    ) ||
    /\b(11000|23505)\b/.test(normalizedText) ||
    error?.response?.status === 409;

  if (isDuplicate) {
    if (/\b(email|e mail|correo)\b/.test(normalizedText)) {
      return 'Ya existe una persona registrada con ese correo electrónico.';
    }
    if (/\b(phone|telefono|celular)\b/.test(normalizedText)) {
      return 'Ya existe una persona registrada con ese número de teléfono.';
    }
    if (/\b(dni|document|documento|identity)\b/.test(normalizedText)) {
      return 'Ya existe una persona registrada con ese DNI o número de documento.';
    }
    return 'Ya existe una persona con alguno de los datos ingresados. Verifica el DNI, correo electrónico y teléfono.';
  }

  if (typeof message === 'string' && message.trim() && !/\b(request failed|axioserror|status code|internal server error|stack trace|e11000|23505)\b/i.test(message)) {
    return message;
  }
  return 'No se pudo guardar la persona. Verifica los datos e inténtalo nuevamente.';
};

export const CustomerModal = ({ isOpen, onClose, onSave, personToEdit }) => {
  const [formData, setFormData] = useState(() => createInitialFormState(personToEdit));
  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);
  const isEditing = Boolean(personToEdit);
  const savingRef = useRef(false);
  const dialogRef = useAccessibleDialog(isOpen, onClose);

  useEffect(() => {
    if (!isOpen) return;
    setFormData(createInitialFormState(personToEdit));
    setTouched({});
    setSubmitError('');
    setSaving(false);
    savingRef.current = false;
  }, [isOpen, personToEdit]);

  if (!isOpen) return null;

  const fieldNames = [
    'ubigeo_code',
    'name',
    'last_name',
    'document_number',
    'phone',
    'email',
    'street',
    ...(!isEditing ? ['password'] : []),
  ];
  const errors = Object.fromEntries(
    fieldNames.map((field) => [
      field,
      validateField(field, formData[field] || '', formData.document_type),
    ]),
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setTouched((current) => ({ ...current, [name]: true }));
    setSubmitError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTouched(Object.fromEntries(fieldNames.map((field) => [field, true])));

    if (savingRef.current || fieldNames.some((field) => errors[field])) return;

    const payload = { ...formData };
    if (isEditing) delete payload.password;

    savingRef.current = true;
    setSaving(true);
    setSubmitError('');
    try {
      await onSave(payload);
    } catch (error) {
      console.error('Error al guardar persona:', error);
      setSubmitError(getServerErrorMessage(error));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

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
                <option value="ADM">ADM (Administrador)</option>
                <option value="VEN">VEN (Vendedor)</option>
                <option value="ALM">ALM (Almacenero)</option>
                <option value="CLI">CLI (Cliente)</option>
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
              className="rounded-lg bg-gray-100 px-4 py-2 text-xs font-semibold text-gray-600 transition-colors hover:bg-gray-200 disabled:opacity-60"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-lg bg-[#609b2e] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4d7c24] disabled:cursor-wait disabled:opacity-60"
            >
              {saving ? 'Guardando...' : isEditing ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
