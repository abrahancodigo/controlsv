const { onCall, HttpsError } = require('firebase-functions/v2/https')
const { onDocumentCreated, onDocumentUpdated } = require('firebase-functions/v2/firestore')
const admin = require('firebase-admin')
admin.initializeApp()

// Crear usuario desde el panel de admin. Uso:
//   const createUser = firebase.app().functions().httpsCallable('createUser')
//   await createUser({ email, password, displayName, role, companyId })
exports.createUser = onCall(async (req) => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Debes iniciar sesión')
  const caller = await admin.firestore().collection('users').doc(req.auth.uid).get()
  if (!caller.exists || !['superadmin', 'company_admin'].includes(caller.data().role)) {
    throw new HttpsError('permission-denied', 'Sin permisos')
  }

  const { email, password, displayName, role, companyId } = req.data
  if (!email || !password || !role) throw new HttpsError('invalid-argument', 'Faltan datos')

  // Súper admin puede crear para cualquier empresa; admin solo para la suya
  let targetCompany = companyId
  if (caller.data().role !== 'superadmin') {
    targetCompany = caller.data().companyId
  }
  if (role === 'superadmin' && caller.data().role !== 'superadmin') {
    throw new HttpsError('permission-denied', 'No puedes crear Súper Admin')
  }

  const userRecord = await admin.auth().createUser({ email, password, displayName })
  await admin.firestore().collection('users').doc(userRecord.uid).set({
    email, displayName, role, companyId: targetCompany, active: true,
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  })
  return { uid: userRecord.uid }
})

// Inicializar Súper Admin. Ejecutar una sola vez desde la consola:
//   firebase functions:call seedSuperAdmin --data '{"email":"admin@controlsv.sv","password":"admin123"}'
exports.seedSuperAdmin = onCall(async (req) => {
  const { email, password } = req.data
  if (!email || !password) throw new HttpsError('invalid-argument', 'Email y password requeridos')
  try {
    const existing = await admin.auth().getUserByEmail(email)
    await admin.firestore().collection('users').doc(existing.uid).set({
      email, role: 'superadmin', active: true, companyId: null,
      displayName: 'Súper Admin',
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true })
    return { uid: existing.uid }
  } catch (e) {
    const userRecord = await admin.auth().createUser({ email, password, displayName: 'Súper Admin' })
    await admin.firestore().collection('users').doc(userRecord.uid).set({
      email, role: 'superadmin', active: true, companyId: null, displayName: 'Súper Admin',
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    })
    return { uid: userRecord.uid }
  }
})

// Cambiar contraseña (admin)
exports.resetUserPassword = onCall(async (req) => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Debes iniciar sesión')
  const caller = await admin.firestore().collection('users').doc(req.auth.uid).get()
  if (!caller.exists || !['superadmin', 'company_admin'].includes(caller.data().role)) {
    throw new HttpsError('permission-denied', 'Sin permisos')
  }
  const { uid, password } = req.data
  await admin.auth().updateUser(uid, { password })
  return { success: true }
})
