const uid = () => Math.random().toString(36).slice(2, 11)

const today = new Date()
const daysAgo = (n) => new Date(today.getTime() - n * 86400000).toISOString()
const daysAhead = (n) => new Date(today.getTime() + n * 86400000).toISOString()

export function seedMockData() {
  const companies = [
    { id: 'c1', name: 'Transportes El Sol', nit: '0614-123456-101-2', address: 'San Salvador', phone: '2222-1111', active: true, createdAt: daysAgo(60) },
    { id: 'c2', name: 'Logística Centroamericana', nit: '0614-987654-101-1', address: 'Santa Ana', phone: '2444-2222', active: true, createdAt: daysAgo(45) },
  ]

  const users = [
    { id: 'u1', email: 'admin@controlsv.sv', password: 'admin123', displayName: 'Súper Admin', role: 'superadmin', companyId: null, active: true, createdAt: daysAgo(60) },
    { id: 'u2', email: 'admin@sol.com', password: 'sol123', displayName: 'Mario Hernández', role: 'company_admin', companyId: 'c1', active: true, createdAt: daysAgo(55) },
    { id: 'u3', email: 'mecanico@sol.com', password: 'mec123', displayName: 'Carlos Pérez', role: 'mechanic', companyId: 'c1', active: true, createdAt: daysAgo(50) },
    { id: 'u4', email: 'operador@sol.com', password: 'op123', displayName: 'José Martínez', role: 'operator', companyId: 'c1', active: true, createdAt: daysAgo(40) },
    { id: 'u5', email: 'admin@logistica.com', password: 'log123', displayName: 'Ana Rivera', role: 'company_admin', companyId: 'c2', active: true, createdAt: daysAgo(40) },
  ]

  const vehicles = [
    { id: 'v1', companyId: 'c1', plate: 'P-123ABC', brand: 'Toyota', model: 'Hilux', year: 2021, color: 'Blanco', type: 'pickup', vin: '8AJBA3CD2P0123456', currentMileage: 45200, status: 'active', fuelType: 'diesel', capacity: '4 cilindros', acquisitionDate: daysAgo(800), photo: null },
    { id: 'v2', companyId: 'c1', plate: 'P-456DEF', brand: 'Hyundai', model: 'H1', year: 2020, color: 'Plata', type: 'van', vin: 'KMHGH4JG8PU123456', currentMileage: 78900, status: 'active', fuelType: 'diesel', capacity: '12 pasajeros', acquisitionDate: daysAgo(1100), photo: null },
    { id: 'v3', companyId: 'c1', plate: 'P-789GHI', brand: 'Isuzu', model: 'NPR', year: 2019, color: 'Naranja', type: 'truck', vin: 'JALC4V164P7001234', currentMileage: 156000, status: 'workshop', fuelType: 'diesel', capacity: '5 ton', acquisitionDate: daysAgo(1500), photo: null },
    { id: 'v4', companyId: 'c2', plate: 'P-321JKL', brand: 'Mazda', model: 'CX-5', year: 2022, color: 'Negro', type: 'car', vin: 'JM3KE2CY9P0123456', currentMileage: 23400, status: 'active', fuelType: 'gasoline', capacity: '5 pasajeros', acquisitionDate: daysAgo(500), photo: null },
  ]

  const drivers = [
    { id: 'd1', companyId: 'c1', name: 'Roberto Castro', license: '0123-456-789-0', licenseExpiry: daysAhead(180), phone: '7700-1111', status: 'active', photo: null },
    { id: 'd2', companyId: 'c1', name: 'Luis Ramírez', license: '0456-789-012-3', licenseExpiry: daysAhead(30), phone: '7700-2222', status: 'active', photo: null },
    { id: 'd3', companyId: 'c2', name: 'Miguel Torres', license: '0789-012-345-6', licenseExpiry: daysAhead(120), phone: '7700-3333', status: 'active', photo: null },
  ]

  const assignments = [
    { id: 'a1', companyId: 'c1', vehicleId: 'v1', driverId: 'd1', startDate: daysAgo(20), endDate: null, active: true },
    { id: 'a2', companyId: 'c1', vehicleId: 'v2', driverId: 'd2', startDate: daysAgo(15), endDate: null, active: true },
    { id: 'a3', companyId: 'c2', vehicleId: 'v4', driverId: 'd3', startDate: daysAgo(10), endDate: null, active: true },
  ]

  const maintenance = [
    { id: 'm1', companyId: 'c1', vehicleId: 'v1', type: 'preventivo', description: 'Cambio de aceite y filtros', scheduledDate: daysAhead(5), completedDate: null, status: 'scheduled', mechanicId: 'u3', items: [{ itemId: 'i1', name: 'Filtro de aceite', quantity: 1, unitCost: 18.5 }, { itemId: 'i2', name: 'Aceite Mobil 15W-40', quantity: 6, unitCost: 12.0 }], laborCost: 35, totalCost: 125.5, notes: 'Mantenimiento de 45k km' },
    { id: 'm2', companyId: 'c1', vehicleId: 'v3', type: 'correctivo', description: 'Reparación de frenos', scheduledDate: daysAgo(3), completedDate: daysAgo(1), status: 'completed', mechanicId: 'u3', items: [{ itemId: 'i3', name: 'Balata de freno', quantity: 4, unitCost: 25.0 }], laborCost: 80, totalCost: 180, notes: 'Se reemplazaron balatas delanteras' },
    { id: 'm3', companyId: 'c2', vehicleId: 'v4', type: 'preventivo', description: 'Rotación de llantas', scheduledDate: daysAhead(12), completedDate: null, status: 'scheduled', mechanicId: null, items: [], laborCost: 20, totalCost: 20, notes: '' },
  ]

  const inventory = [
    { id: 'i1', companyId: 'c1', name: 'Filtro de aceite Toyota', sku: 'FT-001', category: 'Filtros', quantity: 24, minStock: 10, unitCost: 18.5, supplier: 'AutoRepuestos SV', location: 'Estante A-1' },
    { id: 'i2', companyId: 'c1', name: 'Aceite Mobil 15W-40 (galón)', sku: 'AC-001', category: 'Lubricantes', quantity: 8, minStock: 12, unitCost: 12.0, supplier: 'Mobil Distribuidor', location: 'Estante B-2' },
    { id: 'i3', companyId: 'c1', name: 'Balata de freno Nissan', sku: 'BF-001', category: 'Frenos', quantity: 16, minStock: 8, unitCost: 25.0, supplier: 'AutoRepuestos SV', location: 'Estante C-3' },
    { id: 'i4', companyId: 'c2', name: 'Llanta 215/65R16', sku: 'LL-215', category: 'Llantas', quantity: 4, minStock: 6, unitCost: 95.0, supplier: 'Goodyear SV', location: 'Almacén central' },
  ]

  const fuel = [
    { id: 'f1', companyId: 'c1', vehicleId: 'v1', driverId: 'd1', date: daysAgo(2), liters: 60, pricePerLiter: 1.18, totalCost: 70.8, mileage: 45200, fuelType: 'diesel', station: 'Puma San Salvador' },
    { id: 'f2', companyId: 'c1', vehicleId: 'v1', driverId: 'd1', date: daysAgo(20), liters: 55, pricePerLiter: 1.15, totalCost: 63.25, mileage: 44100, fuelType: 'diesel', station: 'Puma San Salvador' },
    { id: 'f3', companyId: 'c1', vehicleId: 'v2', driverId: 'd2', date: daysAgo(5), liters: 70, pricePerLiter: 1.18, totalCost: 82.6, mileage: 78900, fuelType: 'diesel', station: 'Shell Santa Tecla' },
    { id: 'f4', companyId: 'c2', vehicleId: 'v4', driverId: 'd3', date: daysAgo(3), liters: 40, pricePerLiter: 1.25, totalCost: 50.0, mileage: 23400, fuelType: 'gasoline', station: 'Unól San Salvador' },
  ]

  const costs = [
    { id: 'co1', companyId: 'c1', type: 'maintenance', vehicleId: 'v3', description: 'Reparación de frenos', amount: 180, date: daysAgo(1), invoiceNumber: 'FAC-2024-001', provider: 'Taller Mecánico López' },
    { id: 'co2', companyId: 'c1', type: 'fuel', vehicleId: 'v1', description: 'Carga diésel', amount: 70.8, date: daysAgo(2), invoiceNumber: '', provider: 'Puma' },
    { id: 'co3', companyId: 'c1', type: 'other', vehicleId: 'v2', description: 'Lavado y limpieza', amount: 15, date: daysAgo(7), invoiceNumber: '', provider: 'AutoLavado Express' },
    { id: 'co4', companyId: 'c2', type: 'fuel', vehicleId: 'v4', description: 'Carga gasolina', amount: 50, date: daysAgo(3), invoiceNumber: '', provider: 'Unól' },
  ]

  const data = { companies, users, vehicles, drivers, assignments, maintenance, inventory, fuel, costs }
  localStorage.setItem('controlsv_mock', JSON.stringify(data))
  return data
}
