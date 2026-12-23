import MaintenanceRecord from '../models/MaintenanceRecord.js'
import createCrudRouter from './crudRouter.js'

export default createCrudRouter({
  Model: MaintenanceRecord,
  filters: ['motorId', 'type', 'priority', 'status'],
  searchFields: ['motorId', 'motorName', 'technician', 'notes']
})