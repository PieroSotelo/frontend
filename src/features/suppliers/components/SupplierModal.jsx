import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export const SupplierModal = ({ isOpen, onClose, onSave, supplierToEdit }) => {
  const initialFormState = {
    commercialName: '',
    phone: '',
    email: '',
    ubigeoCode: '',
    ruc: '',
    address: '',
  };

  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (supplierToEdit) {
      setFormData({
        commercialName: supplierToEdit.commercialName || '',
        phone: supplierToEdit.phone || '',
        email: supplierToEdit.email || '',
        ubigeoCode: supplierToEdit.ubigeoCode || '',
        ruc: supplierToEdit.ruc || '',
        address: supplierToEdit.address || '',
      });
    } else {
      setFormData(initialFormState);
    }
    setErrors({});
    setTouched({});
  }, [supplierToEdit, isOpen]);

  const validateField = (name, value) => {
    let errorMsg = '';
    
    if (name === 'commercialName') {
      if (!value.trim()) {
        errorMsg = 'El nombre comercial es obligatorio.';
      }
    }
    if (name === 'ruc') {
      if (!value.trim()) {
        errorMsg = 'El RUC es obligatorio.';
      }
    }
    if (name === 'email') {
      if (value && !/\S+@\S+\.\S+/.test(value)) {
        errorMsg = 'Formato de correo inválido.';
      }
    }
    if (name === 'phone') {
      if (!value.trim()) {
        errorMsg = 'El teléfono es obligatorio.';
      }
    }

    return errorMsg;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setTouched((prev) => ({ ...prev, [name]: true }));
    const fieldError = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: fieldError }));
  };

  const validateAll = () => {
    const newErrors = {};
    Object.keys(formData).forEach((key) => {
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateAll()) return;

    onSave(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden border border-gray-100">
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-bold text-gray-800">
            {supplierToEdit ? 'Editar Proveedor' : 'Crear Nuevo Proveedor'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Nombre Comercial</label>
              <input
                type="text"
                name="commercialName"
                value={formData.commercialName}
                onChange={handleChange}
                className={`w-full text-xs p-2.5 rounded-lg border ${
                  touched.commercialName && errors.commercialName ? 'border-red-500 bg-red-50' : 'border-gray-200'
                } focus:outline-none focus:border-[#609b2e]`}
              />
              {touched.commercialName && errors.commercialName && (
                <p className="text-[10px] font-bold text-red-500 mt-1">{errors.commercialName}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">RUC</label>
              <input
                type="text"
                name="ruc"
                value={formData.ruc}
                onChange={handleChange}
                className={`w-full text-xs p-2.5 rounded-lg border ${
                  touched.ruc && errors.ruc ? 'border-red-500 bg-red-50' : 'border-gray-200'
                } focus:outline-none focus:border-[#609b2e]`}
              />
              {touched.ruc && errors.ruc && (
                <p className="text-[10px] font-bold text-red-500 mt-1">{errors.ruc}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Teléfono</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={`w-full text-xs p-2.5 rounded-lg border ${
                  touched.phone && errors.phone ? 'border-red-500 bg-red-50' : 'border-gray-200'
                } focus:outline-none focus:border-[#609b2e]`}
              />
              {touched.phone && errors.phone && (
                <p className="text-[10px] font-bold text-red-500 mt-1">{errors.phone}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full text-xs p-2.5 rounded-lg border ${
                  touched.email && errors.email ? 'border-red-500 bg-red-50' : 'border-gray-200'
                } focus:outline-none focus:border-[#609b2e]`}
              />
              {touched.email && errors.email && (
                <p className="text-[10px] font-bold text-red-500 mt-1">{errors.email}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Código Ubigeo</label>
              <input
                type="text"
                name="ubigeoCode"
                value={formData.ubigeoCode}
                onChange={handleChange}
                className={`w-full text-xs p-2.5 rounded-lg border ${
                  touched.ubigeoCode && errors.ubigeoCode ? 'border-red-500 bg-red-50' : 'border-gray-200'
                } focus:outline-none focus:border-[#609b2e]`}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Dirección</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className={`w-full text-xs p-2.5 rounded-lg border ${
                  touched.address && errors.address ? 'border-red-500 bg-red-50' : 'border-gray-200'
                } focus:outline-none focus:border-[#609b2e]`}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#609b2e] rounded-lg hover:bg-[#4d7c24] transition-colors cursor-pointer"
            >
              {supplierToEdit ? 'Guardar Cambios' : 'Crear Proveedor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
