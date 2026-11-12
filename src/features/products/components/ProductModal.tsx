import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { X } from 'lucide-react';
import { useProductOptions } from '../hooks/useProductOptions';
import type { Product, ProductPayload } from '../../../shared/types/api';

type ProductFormState = {
  categoryId: string
  supplierId: string
  name: string
  description: string
  mediaUnit: string
  unitPrice: string
  quantity: string
  expirationDate: string
}

type ProductFormField = keyof ProductFormState

type ProductModalProps = {
  isOpen: boolean
  onClose: () => void
  onSave: (payload: ProductPayload) => void | Promise<void>
  productToEdit: Product | null
}

const createInitialFormState = (productToEdit: Product | null): ProductFormState => ({
  categoryId: String(productToEdit?.categoryId ?? ''),
  supplierId: String(productToEdit?.supplierId ?? ''),
  name: productToEdit?.name || '',
  description: productToEdit?.description || '',
  mediaUnit: productToEdit?.mediaUnit || 'KG',
  unitPrice: productToEdit?.unitPrice == null ? '' : String(productToEdit.unitPrice),
  quantity: String(productToEdit?.quantity ?? 0),
  expirationDate: productToEdit?.expirationDate ? productToEdit.expirationDate.split('T')[0] : '',
});

const validationFields: ProductFormField[] = [
  'name',
  'description',
  'unitPrice',
  'quantity',
  'expirationDate',
]

const productFormFields: ProductFormField[] = [
  'categoryId',
  'supplierId',
  'name',
  'description',
  'mediaUnit',
  'unitPrice',
  'quantity',
  'expirationDate',
]

export const ProductModal = ({
  isOpen,
  onClose,
  onSave,
  productToEdit,
}: ProductModalProps) => {
  const { categories, suppliers, loadingOptions, error: optionsError, retry } = useProductOptions(isOpen);
  const [formData, setFormData] = useState(() => createInitialFormState(productToEdit));
  const [errors, setErrors] = useState<Partial<Record<ProductFormField, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<ProductFormField, boolean>>>({});

  // Lógica de validación por campo individual
  const validateField = (name: ProductFormField, value: string): string => {
    let errorMsg = '';
    const nameRegex = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s.%-]+$/;

    if (name === 'name') {
      if (!value.trim()) {
        errorMsg = 'El nombre del producto es obligatorio.';
      } else if (!nameRegex.test(value)) {
        errorMsg = 'No se permiten caracteres especiales como &&, "", °, !, |.';
      }
    }

    if (name === 'description') {
      if (value && !nameRegex.test(value)) {
        errorMsg = 'La descripción contiene caracteres no permitidos.';
      }
    }

    if (name === 'unitPrice') {
      if (!value || Number.isNaN(Number(value)) || Number(value) <= 0) {
        errorMsg = 'El precio debe ser un número positivo mayor a 0.';
      }
    }

    if (name === 'quantity') {
      if (value === '' || Number.isNaN(Number(value)) || Number(value) < 0) {
        errorMsg = 'Ingrese un stock válido (0 o mayor).';
      }
    }

    if (name === 'expirationDate') {
      if (!value) {
        errorMsg = 'La fecha de vencimiento es obligatoria.';
      } else {
        const selectedDate = new Date(value + 'T00:00:00');
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDate <= today) {
          errorMsg = 'La fecha de vencimiento debe ser posterior al día de hoy.';
        }
      }
    }

    return errorMsg;
  };

  // Manejador genérico en tiempo real
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const field = productFormFields.find((candidate) => candidate === name);
    if (!field) return;

    setFormData((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => ({ ...prev, [field]: true }));

    const fieldError = validateField(field, value);
    setErrors((prev) => ({ ...prev, [field]: fieldError }));
  };

  // Validar todos los campos juntos al intentar enviar
  const validateAll = () => {
    const newErrors: Partial<Record<ProductFormField, string>> = {};
    validationFields.forEach((key) => {
      const err = validateField(key, formData[key]);
      if (err) newErrors[key] = err;
    });

    setErrors(newErrors);
    setTouched({
      name: true,
      description: true,
      unitPrice: true,
      quantity: true,
      expirationDate: true,
    });

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateAll()) return;

    const stock = Number(formData.quantity);
    const computedState = stock === 0 ? 'I' : 'A';

    const categoryId = formData.categoryId || categories[0]?.id || categories[0]?._id || '';
    const supplierId = formData.supplierId || suppliers[0]?.id || suppliers[0]?._id || '';
    const parsedCatId = Number(categoryId);
    const parsedSupId = Number(supplierId);

    const payload: ProductPayload = {
      ...formData,
      categoryId: isNaN(parsedCatId) ? categoryId : parsedCatId,
      supplierId: isNaN(parsedSupId) ? supplierId : parsedSupId,
      unitPrice: Number(formData.unitPrice),
      quantity: stock,
      state: computedState,
      expirationDate: formData.expirationDate.includes('T')
        ? formData.expirationDate
        : `${formData.expirationDate}T00:00:00`,
    };

    await onSave(payload);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden border border-gray-100">
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-bold text-gray-800">
            {productToEdit ? 'Editar Producto' : 'Crear Nuevo Producto'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {optionsError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              <span>{optionsError}</span>
              <button
                type="button"
                onClick={() => void retry()}
                disabled={loadingOptions}
                className="shrink-0 font-bold underline disabled:opacity-50"
              >
                {loadingOptions ? 'Reintentando...' : 'Reintentar'}
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Categoría */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Categoría</label>
              <select
                name="categoryId"
                value={formData.categoryId || categories[0]?.id || categories[0]?._id || ''}
                onChange={handleChange}
                disabled={loadingOptions}
                className="w-full text-xs p-2.5 rounded-lg border border-gray-200 focus:outline-none focus:border-[#609b2e] bg-white"
              >
                {categories.length === 0 ? (
                  <option value="">{loadingOptions ? 'Cargando categorías...' : 'Sin categorías'}</option>
                ) : (
                  categories.map((category, index) => {
                    const categoryId = category.id || category._id || index;
                    const categoryName =
                      category.name ||
                      category['nombre'] ||
                      category.description ||
                      `Categoría ${categoryId}`;
                    return (
                      <option key={categoryId} value={categoryId}>
                        {categoryName}
                      </option>
                    );
                  })
                )}
              </select>
            </div>

            {/* Proveedor */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Proveedor</label>
              <select
                name="supplierId"
                value={formData.supplierId || suppliers[0]?.id || suppliers[0]?._id || ''}
                onChange={handleChange}
                disabled={loadingOptions}
                className="w-full text-xs p-2.5 rounded-lg border border-gray-200 focus:outline-none focus:border-[#609b2e] bg-white"
              >
                {suppliers.length === 0 ? (
                  <option value="">{loadingOptions ? 'Cargando proveedores...' : 'Sin proveedores'}</option>
                ) : (
                  suppliers.map((supplier, index) => {
                    const supplierId = supplier.id || supplier._id || index;
                    const supplierName =
                      supplier.commercialName ||
                      supplier['nombrecomercial'] ||
                      supplier.commercialname ||
                      supplier.name ||
                      supplier['nombre'] ||
                      supplier.email ||
                      supplier['correo electrónico'] ||
                      `Proveedor ${index + 1}`;

                    return (
                      <option key={supplierId} value={supplierId}>
                        {supplierName}
                      </option>
                    );
                  })
                )}
              </select>
            </div>
          </div>

          {/* Nombre del Producto */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Nombre del Producto</label>
            <input
              type="text"
              name="name"
              placeholder="Ej: Herbicida Forte"
              value={formData.name}
              onChange={handleChange}
              className={`w-full text-xs p-2.5 rounded-lg border ${
                touched.name && errors.name ? 'border-red-500 bg-red-50' : 'border-gray-200'
              } focus:outline-none focus:border-[#609b2e]`}
            />
            {touched.name && errors.name && (
              <p className="text-[10px] font-bold text-red-500 mt-1">{errors.name}</p>
            )}
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Descripción</label>
            <input
              type="text"
              name="description"
              placeholder="Describe el producto..."
              value={formData.description}
              onChange={handleChange}
              className={`w-full text-xs p-2.5 rounded-lg border ${
                touched.description && errors.description ? 'border-red-500 bg-red-50' : 'border-gray-200'
              } focus:outline-none focus:border-[#609b2e]`}
            />
            {touched.description && errors.description && (
              <p className="text-[10px] font-bold text-red-500 mt-1">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Unidad de Medida */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Unidad de medida</label>
              <select
                name="mediaUnit"
                value={formData.mediaUnit}
                onChange={handleChange}
                className="w-full text-xs p-2.5 rounded-lg border border-gray-200 focus:outline-none focus:border-[#609b2e] bg-white"
              >
                <option value="KG">Kilogramos (KG)</option>
                <option value="L">Litros (L)</option>
                <option value="sack">Saco / Bolsa</option>
              </select>
            </div>

            {/* Precio Unitario */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Precio Unitario</label>
              <input
                type="number"
                step="0.01"
                name="unitPrice"
                placeholder="0.00"
                value={formData.unitPrice}
                onChange={handleChange}
                className={`w-full text-xs p-2.5 rounded-lg border ${
                  touched.unitPrice && errors.unitPrice ? 'border-red-500 bg-red-50' : 'border-gray-200'
                } focus:outline-none focus:border-[#609b2e]`}
              />
              {touched.unitPrice && errors.unitPrice && (
                <p className="text-[10px] font-bold text-red-500 mt-1">{errors.unitPrice}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Cantidad / Stock */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Cantidad / Stock</label>
              <input
                type="number"
                name="quantity"
                placeholder="0"
                value={formData.quantity}
                onChange={handleChange}
                className={`w-full text-xs p-2.5 rounded-lg border ${
                  touched.quantity && errors.quantity ? 'border-red-500 bg-red-50' : 'border-gray-200'
                } focus:outline-none focus:border-[#609b2e]`}
              />
              {touched.quantity && errors.quantity && (
                <p className="text-[10px] font-bold text-red-500 mt-1">{errors.quantity}</p>
              )}
            </div>

            {/* Fecha de Vencimiento */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Fecha de vencimiento</label>
              <input
                type="date"
                name="expirationDate"
                value={formData.expirationDate}
                onChange={handleChange}
                className={`w-full text-xs p-2.5 rounded-lg border ${
                  touched.expirationDate && errors.expirationDate ? 'border-red-500 bg-red-50' : 'border-gray-200'
                } focus:outline-none focus:border-[#609b2e]`}
              />
              {touched.expirationDate && errors.expirationDate && (
                <p className="text-[10px] font-bold text-red-500 mt-1">{errors.expirationDate}</p>
              )}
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
              {productToEdit ? 'Guardar Cambios' : 'Crear Producto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};