# Informational API reference

This document describes the original implementation through static source review. “Observed” means a read, write, or transition was traced in the reviewed code; it does not mean the application was executed. A schema field without an identified consumer is not automatically obsolete. Future behavior specifications and improvements belong to a separate modernization stage.

This inventory lists route declarations mounted by the reviewed backend and an additional unmounted declaration. It is not an OpenAPI contract. Parameter/body names are inferred from direct controller reads and may omit nested/helper-dependent fields. A frontend reference identifies a call site, not proof that the containing method executes.

## GET `/lomodeboa/trayectos`

**Registration:** declared, not mounted in the reviewed app.

**Handler:** `lomodeboaTrayectoListControllers.list_all_trayectos`. Middleware: `none`. Roles: none extracted.

**Route source:** [api/routes/lomodeboaTrayectoListRoutes.js](../api/routes/lomodeboaTrayectoListRoutes.js).

**Controller:** [api/controllers/lomodeboaTrayectoListController.js](../api/controllers/lomodeboaTrayectoListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/places`

**Registration:** mounted.

**Handler:** `lomodeboaPlaceListControllers.list_all_places`. Middleware: `none`. Roles: none extracted.

**Path parameters inferred:** `company`.

**Route source:** [api/routes/lomodeboaPlaceListRoutes.js](../api/routes/lomodeboaPlaceListRoutes.js).

**Controller:** [api/controllers/lomodeboaPlaceListController.js](../api/controllers/lomodeboaPlaceListController.js).

**Frontend call sites:** `src/components/search/SearchMain.vue:350`; `src/components/search/SearchGeneral.vue:385`.

## GET `/lomodeboa/company/places/:company`

**Registration:** mounted.

**Handler:** `lomodeboaPlaceListControllers.list_all_places_for_company`. Middleware: `local`. Roles: `admin`, `agent`.

**Path parameters inferred:** `company`.

**Route source:** [api/routes/lomodeboaPlaceListRoutes.js](../api/routes/lomodeboaPlaceListRoutes.js).

**Controller:** [api/controllers/lomodeboaPlaceListController.js](../api/controllers/lomodeboaPlaceListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/company/places_add_city/:company`

**Registration:** mounted.

**Handler:** `lomodeboaPlaceListControllers.list_all_places_for_company_add_city`. Middleware: `local`. Roles: `admin`, `agent`.

**Path parameters inferred:** `company`.

**Route source:** [api/routes/lomodeboaPlaceListRoutes.js](../api/routes/lomodeboaPlaceListRoutes.js).

**Controller:** [api/controllers/lomodeboaPlaceListController.js](../api/controllers/lomodeboaPlaceListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/company/places/domain/:domain`

**Registration:** mounted.

**Handler:** `lomodeboaPlaceListControllers.list_all_places_for_company_domain`. Middleware: `remote`. Roles: `global`.

**Path parameters inferred:** `domain`.

**Route source:** [api/routes/lomodeboaPlaceListRoutes.js](../api/routes/lomodeboaPlaceListRoutes.js).

**Controller:** [api/controllers/lomodeboaPlaceListController.js](../api/controllers/lomodeboaPlaceListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/company/places/filter/:place/:company`

**Registration:** mounted.

**Handler:** `lomodeboaPlaceListControllers.filter_places_company`. Middleware: `local`. Roles: `admin`, `agent`.

**Path parameters inferred:** `company`, `place`.

**Route source:** [api/routes/lomodeboaPlaceListRoutes.js](../api/routes/lomodeboaPlaceListRoutes.js).

**Controller:** [api/controllers/lomodeboaPlaceListController.js](../api/controllers/lomodeboaPlaceListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/places/:lugar/:country`

**Registration:** mounted.

**Handler:** `lomodeboaPlaceListControllers.find_one_place`. Middleware: `local`. Roles: `admin`, `agent`.

**Path parameters inferred:** `country`, `lugar`.

**Route source:** [api/routes/lomodeboaPlaceListRoutes.js](../api/routes/lomodeboaPlaceListRoutes.js).

**Controller:** [api/controllers/lomodeboaPlaceListController.js](../api/controllers/lomodeboaPlaceListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/places/filter/:place/:country`

**Registration:** mounted.

**Handler:** `lomodeboaPlaceListControllers.filter_places`. Middleware: `local`. Roles: `admin`, `agent`.

**Path parameters inferred:** `country`, `place`.

**Route source:** [api/routes/lomodeboaPlaceListRoutes.js](../api/routes/lomodeboaPlaceListRoutes.js).

**Controller:** [api/controllers/lomodeboaPlaceListController.js](../api/controllers/lomodeboaPlaceListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/places/new`

**Registration:** mounted.

**Handler:** `lomodeboaPlaceListControllers.save_new_place`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `_id`, `administrative`, `city`, `companyId`, `country`, `countryCode`, `county`, `latlng`, `place`, `timezone`, `value`.

**Route source:** [api/routes/lomodeboaPlaceListRoutes.js](../api/routes/lomodeboaPlaceListRoutes.js).

**Controller:** [api/controllers/lomodeboaPlaceListController.js](../api/controllers/lomodeboaPlaceListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/places/edit`

**Registration:** mounted.

**Handler:** `lomodeboaPlaceListControllers.editPlace`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `_id`, `companyId`, `place`, `type`.

**Route source:** [api/routes/lomodeboaPlaceListRoutes.js](../api/routes/lomodeboaPlaceListRoutes.js).

**Controller:** [api/controllers/lomodeboaPlaceListController.js](../api/controllers/lomodeboaPlaceListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/places/delete`

**Registration:** mounted.

**Handler:** `lomodeboaPlaceListControllers.deletePlace`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `_id`, `companyId`, `place`.

**Route source:** [api/routes/lomodeboaPlaceListRoutes.js](../api/routes/lomodeboaPlaceListRoutes.js).

**Controller:** [api/controllers/lomodeboaPlaceListController.js](../api/controllers/lomodeboaPlaceListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/office/new`

**Registration:** mounted.

**Handler:** `lomodeboaOfficeController.newOffice`. Middleware: `local`. Roles: `admin`.

**Route source:** [api/routes/lomodeboaOfficeRoutes.js](../api/routes/lomodeboaOfficeRoutes.js).

**Controller:** [api/controllers/lomodeboaOfficeController.js](../api/controllers/lomodeboaOfficeController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/holiday/next`

**Registration:** mounted.

**Handler:** `lomodeboaHolidayListControllers.next_holidays`. Middleware: `none`. Roles: none extracted.

**Route source:** [api/routes/lomodeboaHolidayListRoutes.js](../api/routes/lomodeboaHolidayListRoutes.js).

**Controller:** [api/controllers/lomodeboaHolidayListController.js](../api/controllers/lomodeboaHolidayListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/admin/timetable/find/:companyId`

**Registration:** mounted.

**Handler:** `lomodeboaTimeTableControllers.listTimeTable`. Middleware: `local`. Roles: `admin`, `agent`.

**Path parameters inferred:** `companyId`.

**Route source:** [api/routes/lomodeboaTimeTableRoutes.js](../api/routes/lomodeboaTimeTableRoutes.js).

**Controller:** [api/controllers/lomodeboaTimeTableController.js](../api/controllers/lomodeboaTimeTableController.js).

**Frontend call sites:** `src/components/admin/route/trip/Comment.vue:573`.

## POST `/lomodeboa/admin/timetable/new`

**Registration:** mounted.

**Handler:** `lomodeboaTimeTableControllers.newTimeTable`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `data`.

**Route source:** [api/routes/lomodeboaTimeTableRoutes.js](../api/routes/lomodeboaTimeTableRoutes.js).

**Controller:** [api/controllers/lomodeboaTimeTableController.js](../api/controllers/lomodeboaTimeTableController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/admin/find/tours/:id/:idTimeTable`

**Registration:** mounted.

**Handler:** `lomodeboaTimeTableControllers.findTours`. Middleware: `local`. Roles: `admin`, `agent`.

**Path parameters inferred:** `id`, `idTimeTable`.

**Route source:** [api/routes/lomodeboaTimeTableRoutes.js](../api/routes/lomodeboaTimeTableRoutes.js).

**Controller:** [api/controllers/lomodeboaTimeTableController.js](../api/controllers/lomodeboaTimeTableController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/timetable/update`

**Registration:** mounted.

**Handler:** `lomodeboaTimeTableControllers.updateTours`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `data`, `date`, `dates`, `timetableId`.

**Route source:** [api/routes/lomodeboaTimeTableRoutes.js](../api/routes/lomodeboaTimeTableRoutes.js).

**Controller:** [api/controllers/lomodeboaTimeTableController.js](../api/controllers/lomodeboaTimeTableController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/admin/find/timetable/:id/:idTimeTable/:date`

**Registration:** mounted.

**Handler:** `lomodeboaTimeTableControllers.findToursInTimeTable`. Middleware: `local`. Roles: `admin`, `agent`.

**Path parameters inferred:** `date`, `id`, `idTimeTable`.

**Route source:** [api/routes/lomodeboaTimeTableRoutes.js](../api/routes/lomodeboaTimeTableRoutes.js).

**Controller:** [api/controllers/lomodeboaTimeTableController.js](../api/controllers/lomodeboaTimeTableController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/timetable/delete`

**Registration:** mounted.

**Handler:** `lomodeboaTimeTableControllers.deleteTours`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `date`, `dates`, `timetableId`.

**Route source:** [api/routes/lomodeboaTimeTableRoutes.js](../api/routes/lomodeboaTimeTableRoutes.js).

**Controller:** [api/controllers/lomodeboaTimeTableController.js](../api/controllers/lomodeboaTimeTableController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/timetable/delete_all`

**Registration:** mounted.

**Handler:** `lomodeboaTimeTableControllers.deleteTimeTable`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `date`, `dates`, `timetableId`.

**Route source:** [api/routes/lomodeboaTimeTableRoutes.js](../api/routes/lomodeboaTimeTableRoutes.js).

**Controller:** [api/controllers/lomodeboaTimeTableController.js](../api/controllers/lomodeboaTimeTableController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/tours/new`

**Registration:** mounted.

**Handler:** `lomodeboaTimeTableControllers.newTour`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `data`, `timetableId`.

**Route source:** [api/routes/lomodeboaTimeTableRoutes.js](../api/routes/lomodeboaTimeTableRoutes.js).

**Controller:** [api/controllers/lomodeboaTimeTableController.js](../api/controllers/lomodeboaTimeTableController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/timetable/tour/one/insert`

**Registration:** mounted.

**Handler:** `lomodeboaTimeTableControllers.addOneTour`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `data`, `stops`, `timetableId`.

**Route source:** [api/routes/lomodeboaTimeTableRoutes.js](../api/routes/lomodeboaTimeTableRoutes.js).

**Controller:** [api/controllers/lomodeboaTimeTableController.js](../api/controllers/lomodeboaTimeTableController.js).

**Frontend call sites:** `src/components/admin/route/trip/Comment.vue:524`.

## POST `/lomodeboa/admin/timetable/tour/one/update`

**Registration:** mounted.

**Handler:** `lomodeboaTimeTableControllers.updateOneTour`. Middleware: `local`. Roles: `admin`, `agent`.

**Body fields inferred:** `companyId`, `mensaje`, `tickets`, `timetableId`, `tour`.

**Route source:** [api/routes/lomodeboaTimeTableRoutes.js](../api/routes/lomodeboaTimeTableRoutes.js).

**Controller:** [api/controllers/lomodeboaTimeTableController.js](../api/controllers/lomodeboaTimeTableController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/timetable/tour/one/delete`

**Registration:** mounted.

**Handler:** `lomodeboaTimeTableControllers.deleteOneTour`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `tour`.

**Route source:** [api/routes/lomodeboaTimeTableRoutes.js](../api/routes/lomodeboaTimeTableRoutes.js).

**Controller:** [api/controllers/lomodeboaTimeTableController.js](../api/controllers/lomodeboaTimeTableController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/timetable/deleteEmpty`

**Registration:** mounted.

**Handler:** `lomodeboaTimeTableControllers.deleteEmptyTimeTable`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `timetableId`.

**Route source:** [api/routes/lomodeboaTimeTableRoutes.js](../api/routes/lomodeboaTimeTableRoutes.js).

**Controller:** [api/controllers/lomodeboaTimeTableController.js](../api/controllers/lomodeboaTimeTableController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/timetable/changeStatus`

**Registration:** mounted.

**Handler:** `lomodeboaTimeTableControllers.changeSatusTimeTable`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `status`, `timetableId`.

**Route source:** [api/routes/lomodeboaTimeTableRoutes.js](../api/routes/lomodeboaTimeTableRoutes.js).

**Controller:** [api/controllers/lomodeboaTimeTableController.js](../api/controllers/lomodeboaTimeTableController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa`

**Registration:** mounted.

**Handler:** `lomodeboaMainListControllers.app`. Middleware: `none`. Roles: none extracted.

**Route source:** [api/routes/lomodeboaMainListRoutes.js](../api/routes/lomodeboaMainListRoutes.js).

**Controller:** [api/controllers/lomodeboaMainListController.js](../api/controllers/lomodeboaMainListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/loginfb`

**Registration:** mounted.

**Handler:** `lomodeboaUserListController.loginFB`. Middleware: `none`. Roles: none extracted.

**Path parameters inferred:** `email`.

**Body fields inferred:** `email`.

**Route source:** [api/routes/lomodeboaUserListRoutes.js](../api/routes/lomodeboaUserListRoutes.js).

**Controller:** [api/controllers/lomodeboaUserListController.js](../api/controllers/lomodeboaUserListController.js).

**Frontend call sites:** `src/components/account/Login.vue:366`.

## POST `/lomodeboa/admin/account/delete`

**Registration:** mounted.

**Handler:** `lomodeboaUserListController.deleteAccount`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`.

**Route source:** [api/routes/lomodeboaUserListRoutes.js](../api/routes/lomodeboaUserListRoutes.js).

**Controller:** [api/controllers/lomodeboaUserListController.js](../api/controllers/lomodeboaUserListController.js).

**Frontend call sites:** `src/components/admin/settings/AccountSettings.vue:159`.

## POST `/lomodeboa/user/auth/reset`

**Registration:** mounted.

**Handler:** `lomodeboaUserListController.reset_password_token`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `isNew`, `password`, `split`, `token`.

**Route source:** [api/routes/lomodeboaUserListRoutes.js](../api/routes/lomodeboaUserListRoutes.js).

**Controller:** [api/controllers/lomodeboaUserListController.js](../api/controllers/lomodeboaUserListController.js).

**Frontend call sites:** `src/components/account/ChangePasswordGuest.vue:101`; `src/components/account/ConfirmReset.vue:104`.

## GET `/lomodeboa/user/auth/reset_password/:email`

**Registration:** mounted.

**Handler:** `lomodeboaUserListController.reset_password`. Middleware: `none`. Roles: none extracted.

**Path parameters inferred:** `email`.

**Route source:** [api/routes/lomodeboaUserListRoutes.js](../api/routes/lomodeboaUserListRoutes.js).

**Controller:** [api/controllers/lomodeboaUserListController.js](../api/controllers/lomodeboaUserListController.js).

**Frontend call sites:** `src/components/account/ResetPassword.vue:78`.

## GET `/lomodeboa/user/auth/:email/:password/:registrationToken`

**Registration:** mounted.

**Handler:** `lomodeboaUserListController.verificar_usuario`. Middleware: `none`. Roles: none extracted.

**Path parameters inferred:** `email`, `password`, `registrationToken`.

**Route source:** [api/routes/lomodeboaUserListRoutes.js](../api/routes/lomodeboaUserListRoutes.js).

**Controller:** [api/controllers/lomodeboaUserListController.js](../api/controllers/lomodeboaUserListController.js).

**Frontend call sites:** `src/store.js:158`.

## GET `/lomodeboa/user/auth/validar_email/:email`

**Registration:** mounted.

**Handler:** `lomodeboaUserListController.verificar_email_existe`. Middleware: `none`. Roles: none extracted.

**Path parameters inferred:** `email`.

**Route source:** [api/routes/lomodeboaUserListRoutes.js](../api/routes/lomodeboaUserListRoutes.js).

**Controller:** [api/controllers/lomodeboaUserListController.js](../api/controllers/lomodeboaUserListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/user/checkIdetificationDocument/:idetificationDocument`

**Registration:** mounted.

**Handler:** `lomodeboaUserListController.checkIdetificationDocument`. Middleware: `none`. Roles: none extracted.

**Path parameters inferred:** `idetificationDocument`.

**Route source:** [api/routes/lomodeboaUserListRoutes.js](../api/routes/lomodeboaUserListRoutes.js).

**Controller:** [api/controllers/lomodeboaUserListController.js](../api/controllers/lomodeboaUserListController.js).

**Frontend call sites:** `src/components/account/Signup.vue:898`.

## GET `/lomodeboa/user/auth/:email`

**Registration:** mounted.

**Handler:** `lomodeboaUserListController.verificar_usuario_email`. Middleware: `none`. Roles: none extracted.

**Path parameters inferred:** `email`.

**Route source:** [api/routes/lomodeboaUserListRoutes.js](../api/routes/lomodeboaUserListRoutes.js).

**Controller:** [api/controllers/lomodeboaUserListController.js](../api/controllers/lomodeboaUserListController.js).

**Frontend call sites:** `src/components/admin/settings/ProfileSettings.vue:274`; `src/components/account/Signup.vue:925`.

## GET `/lomodeboa/user/auth/domain/name/:domain`

**Registration:** mounted.

**Handler:** `lomodeboaUserListController.isDomainTaked`. Middleware: `none`. Roles: none extracted.

**Path parameters inferred:** `domain`.

**Route source:** [api/routes/lomodeboaUserListRoutes.js](../api/routes/lomodeboaUserListRoutes.js).

**Controller:** [api/controllers/lomodeboaUserListController.js](../api/controllers/lomodeboaUserListController.js).

**Frontend call sites:** `src/components/admin/settings/RegionSettings.vue:158`; `src/components/admin/settings/PayoutSettings.vue:157`; `src/components/account/Signup.vue:981`.

## POST `/lomodeboa/user`

**Registration:** mounted.

**Handler:** `lomodeboaUserListController.createUserAndCompany`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `email`, `logo`, `password`, `registrationToken`, `url`, `user`.

**Route source:** [api/routes/lomodeboaUserListRoutes.js](../api/routes/lomodeboaUserListRoutes.js).

**Controller:** [api/controllers/lomodeboaUserListController.js](../api/controllers/lomodeboaUserListController.js).

**Frontend call sites:** `src/store.js:92`.

## GET `/lomodeboa/user/token/:token/:registrationToken`

**Registration:** mounted.

**Handler:** `lomodeboaUserListController.getUserByToken`. Middleware: `none`. Roles: none extracted.

**Path parameters inferred:** `registrationToken`, `token`.

**Route source:** [api/routes/lomodeboaUserListRoutes.js](../api/routes/lomodeboaUserListRoutes.js).

**Controller:** [api/controllers/lomodeboaUserListController.js](../api/controllers/lomodeboaUserListController.js).

**Frontend call sites:** `src/store.js:349`.

## GET `/lomodeboa/users/:company`

**Registration:** mounted.

**Handler:** `lomodeboaUserListController.getUsers`. Middleware: `local`. Roles: `admin`.

**Path parameters inferred:** `company`.

**Route source:** [api/routes/lomodeboaUserListRoutes.js](../api/routes/lomodeboaUserListRoutes.js).

**Controller:** [api/controllers/lomodeboaUserListController.js](../api/controllers/lomodeboaUserListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/user/new`

**Registration:** mounted.

**Handler:** `lomodeboaUserListController.createUser`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `company`, `email`, `name`, `phone`, `place`, `role`.

**Route source:** [api/routes/lomodeboaUserListRoutes.js](../api/routes/lomodeboaUserListRoutes.js).

**Controller:** [api/controllers/lomodeboaUserListController.js](../api/controllers/lomodeboaUserListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/user/update`

**Registration:** mounted.

**Handler:** `lomodeboaUserListController.updateUser`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `data`, `userId`.

**Route source:** [api/routes/lomodeboaUserListRoutes.js](../api/routes/lomodeboaUserListRoutes.js).

**Controller:** [api/controllers/lomodeboaUserListController.js](../api/controllers/lomodeboaUserListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/user/logout/:token/:registrationToken`

**Registration:** mounted.

**Handler:** `lomodeboaUserListController.logout`. Middleware: `none`. Roles: none extracted.

**Path parameters inferred:** `registrationToken`, `token`.

**Route source:** [api/routes/lomodeboaUserListRoutes.js](../api/routes/lomodeboaUserListRoutes.js).

**Controller:** [api/controllers/lomodeboaUserListController.js](../api/controllers/lomodeboaUserListController.js).

**Frontend call sites:** `src/store.js:310`; `src/store.js:328`; `src/store.js:586`.

## GET `/lomodeboa/admin/payment/company/tour/:idCompany/:idTour`

**Registration:** mounted.

**Handler:** `lomodeboaPaymentControllers.getPayments`. Middleware: `local`. Roles: `admin`, `agent`.

**Path parameters inferred:** `idCompany`, `idTour`.

**Route source:** [api/routes/lomodeboaPaymentRoutes.js](../api/routes/lomodeboaPaymentRoutes.js).

**Controller:** [api/controllers/lomodeboaPaymentController.js](../api/controllers/lomodeboaPaymentController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/shipment/add`

**Registration:** mounted.

**Handler:** `lomodeboaShipmentControllers.addShipmentToTour`. Middleware: `local`. Roles: `admin`, `agent`.

**Body fields inferred:** `companyId`, `infoShipment`, `payment`, `shipmentId`, `tourId`, `track`, `whoReceive`, `whoSend`.

**Route source:** [api/routes/lomodeboaShipmentRoutes.js](../api/routes/lomodeboaShipmentRoutes.js).

**Controller:** [api/controllers/lomodeboaShipmentController.js](../api/controllers/lomodeboaShipmentController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/shipment/find`

**Registration:** mounted.

**Handler:** `lomodeboaShipmentControllers.findShipmments`. Middleware: `local`. Roles: `admin`, `agent`.

**Body fields inferred:** `agent`, `code`, `companyId`, `indexOf`, `length`, `shortdate`, `shortdateF`, `since`, `tour`, `track`, `unity`, `until`, `whoReceiveId`, `whoReceiveName`, `whoSendId`, `whoSendName`.

**Route source:** [api/routes/lomodeboaShipmentRoutes.js](../api/routes/lomodeboaShipmentRoutes.js).

**Controller:** [api/controllers/lomodeboaShipmentController.js](../api/controllers/lomodeboaShipmentController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/companies`

**Registration:** mounted.

**Handler:** `lomodeboaCompanieListControllers.list_all_companies`. Middleware: `none`. Roles: none extracted.

**Route source:** [api/routes/lomodeboaCompanyListRoutes.js](../api/routes/lomodeboaCompanyListRoutes.js).

**Controller:** [api/controllers/lomodeboaCompanyController.js](../api/controllers/lomodeboaCompanyController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/companies/trayectos/:lugar_salida/:lugar_destino`

**Registration:** mounted.

**Handler:** `lomodeboaCompanieListControllers.list_companies_for_trayecto`. Middleware: `none`. Roles: none extracted.

**Path parameters inferred:** `lugar_destino`, `lugar_salida`.

**Route source:** [api/routes/lomodeboaCompanyListRoutes.js](../api/routes/lomodeboaCompanyListRoutes.js).

**Controller:** [api/controllers/lomodeboaCompanyController.js](../api/controllers/lomodeboaCompanyController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/config/vehicle/types`

**Registration:** mounted.

**Handler:** `lomodeboaConfigurationController.getTransportType`. Middleware: `none`. Roles: none extracted.

**Route source:** [api/routes/lomodeboaCompanyListRoutes.js](../api/routes/lomodeboaCompanyListRoutes.js).

**Controller:** [api/controllers/lomodeboaConfigurationController.js](../api/controllers/lomodeboaConfigurationController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/company/find/:idCompany`

**Registration:** mounted.

**Handler:** `lomodeboaCompanieListControllers.find_company`. Middleware: `none`. Roles: none extracted.

**Path parameters inferred:** `idCompany`.

**Route source:** [api/routes/lomodeboaCompanyListRoutes.js](../api/routes/lomodeboaCompanyListRoutes.js).

**Controller:** [api/controllers/lomodeboaCompanyController.js](../api/controllers/lomodeboaCompanyController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/emailvalidationrequest`

**Registration:** mounted.

**Handler:** `lomodeboaCompanieListControllers.emailValidationRequest`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `company`.

**Route source:** [api/routes/lomodeboaCompanyListRoutes.js](../api/routes/lomodeboaCompanyListRoutes.js).

**Controller:** [api/controllers/lomodeboaCompanyController.js](../api/controllers/lomodeboaCompanyController.js).

**Frontend call sites:** `src/components/admin/settings/CertificationsSettings.vue:583`.

## POST `/lomodeboa/phonemanualvalidatiorequest`

**Registration:** mounted.

**Handler:** `lomodeboaCompanieListControllers.phoneManualValidationRequest`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `company`.

**Route source:** [api/routes/lomodeboaCompanyListRoutes.js](../api/routes/lomodeboaCompanyListRoutes.js).

**Controller:** [api/controllers/lomodeboaCompanyController.js](../api/controllers/lomodeboaCompanyController.js).

**Frontend call sites:** `src/components/admin/settings/CertificationsSettings.vue:567`.

## GET `/lomodeboa/emailvalidation`

**Registration:** mounted.

**Handler:** `lomodeboaCompanieListControllers.emailValidation`. Middleware: `none`. Roles: none extracted.

**Query fields inferred:** `token`.

**Route source:** [api/routes/lomodeboaCompanyListRoutes.js](../api/routes/lomodeboaCompanyListRoutes.js).

**Controller:** [api/controllers/lomodeboaCompanyController.js](../api/controllers/lomodeboaCompanyController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/phonemanualvalidation`

**Registration:** mounted.

**Handler:** `lomodeboaCompanieListControllers.phoneManualValidation`. Middleware: `none`. Roles: none extracted.

**Query fields inferred:** `token`.

**Route source:** [api/routes/lomodeboaCompanyListRoutes.js](../api/routes/lomodeboaCompanyListRoutes.js).

**Controller:** [api/controllers/lomodeboaCompanyController.js](../api/controllers/lomodeboaCompanyController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/licensevalidationrequest`

**Registration:** mounted.

**Handler:** `lomodeboaCompanieListControllers.licenseValidationRequest`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `company`.

**Route source:** [api/routes/lomodeboaCompanyListRoutes.js](../api/routes/lomodeboaCompanyListRoutes.js).

**Controller:** [api/controllers/lomodeboaCompanyController.js](../api/controllers/lomodeboaCompanyController.js).

**Frontend call sites:** `src/components/admin/settings/CertificationsSettings.vue:553`.

## GET `/lomodeboa/licensevalidation`

**Registration:** mounted.

**Handler:** `lomodeboaCompanieListControllers.licenseValidation`. Middleware: `none`. Roles: none extracted.

**Query fields inferred:** `observacion`, `token`.

**Route source:** [api/routes/lomodeboaCompanyListRoutes.js](../api/routes/lomodeboaCompanyListRoutes.js).

**Controller:** [api/controllers/lomodeboaCompanyController.js](../api/controllers/lomodeboaCompanyController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/identificationvalidationrequest`

**Registration:** mounted.

**Handler:** `lomodeboaCompanieListControllers.identificationValidationRequest`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `company`.

**Route source:** [api/routes/lomodeboaCompanyListRoutes.js](../api/routes/lomodeboaCompanyListRoutes.js).

**Controller:** [api/controllers/lomodeboaCompanyController.js](../api/controllers/lomodeboaCompanyController.js).

**Frontend call sites:** `src/components/admin/settings/CertificationsSettings.vue:553`.

## GET `/lomodeboa/identificationvalidation`

**Registration:** mounted.

**Handler:** `lomodeboaCompanieListControllers.identificationValidation`. Middleware: `none`. Roles: none extracted.

**Query fields inferred:** `observacion`, `token`.

**Route source:** [api/routes/lomodeboaCompanyListRoutes.js](../api/routes/lomodeboaCompanyListRoutes.js).

**Controller:** [api/controllers/lomodeboaCompanyController.js](../api/controllers/lomodeboaCompanyController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/modaluser`

**Registration:** mounted.

**Handler:** `lomodeboaCompanieListControllers.changeModalUser`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `idCompany`, `isDriver`.

**Route source:** [api/routes/lomodeboaCompanyListRoutes.js](../api/routes/lomodeboaCompanyListRoutes.js).

**Controller:** [api/controllers/lomodeboaCompanyController.js](../api/controllers/lomodeboaCompanyController.js).

**Frontend call sites:** `src/components/ModalUserChange.vue:41`; `src/components/account/ModalUser.vue:118`.

## POST `/lomodeboa/booking`

**Registration:** mounted.

**Handler:** `lomodeboaBookingListControllers.create_booking`. Middleware: `local`. Roles: `admin`, `agent`.

**Body fields inferred:** `ciudad_destino`, `ciudad_origen`, `direccion_destino`, `direccion_origen`, `duracion`, `fecha_salida`, `hora_llegada`, `hora_salida`, `id_horario`, `logo`, `nombre_cooperativa`, `numero_personas`, `pais_destino`, `pais_origen`, `precio`, `tramo`, `valor_servicio`, `via`.

**Route source:** [api/routes/lomodeboaBookingListRoutes.js](../api/routes/lomodeboaBookingListRoutes.js).

**Controller:** [api/controllers/lomodeboaBookingListController.js](../api/controllers/lomodeboaBookingListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/booking/:id_booking`

**Registration:** mounted.

**Handler:** `lomodeboaBookingListControllers.find_booking`. Middleware: `local`. Roles: `admin`, `agent`.

**Path parameters inferred:** `id_booking`.

**Route source:** [api/routes/lomodeboaBookingListRoutes.js](../api/routes/lomodeboaBookingListRoutes.js).

**Controller:** [api/controllers/lomodeboaBookingListController.js](../api/controllers/lomodeboaBookingListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/virtualtransport/:id_horario/:fecha_salida/:tramo`

**Registration:** mounted.

**Handler:** `lomodeboaVirtualTransportListControllers.find_virtual_transport`. Middleware: `none`. Roles: none extracted.

**Path parameters inferred:** `fecha_salida`, `id_horario`, `tramo`.

**Route source:** [api/routes/lomodeboaVirtualTransportListRoutes.js](../api/routes/lomodeboaVirtualTransportListRoutes.js).

**Controller:** [api/controllers/lomodeboaVirtualTransportListController.js](../api/controllers/lomodeboaVirtualTransportListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/virtualtransport/booking`

**Registration:** mounted.

**Handler:** `lomodeboaVirtualTransportListControllers.booking_virtual_transport`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `fecha_salida`, `id_booking`, `id_horario`, `numero_asiento`, `tramo`.

**Route source:** [api/routes/lomodeboaVirtualTransportListRoutes.js](../api/routes/lomodeboaVirtualTransportListRoutes.js).

**Controller:** [api/controllers/lomodeboaVirtualTransportListController.js](../api/controllers/lomodeboaVirtualTransportListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/virtualtransport/unbooking`

**Registration:** mounted.

**Handler:** `lomodeboaVirtualTransportListControllers.unbooking_virtual_transport`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `fecha_salida`, `id_booking`, `id_horario`, `numero_asiento`, `tramo`.

**Route source:** [api/routes/lomodeboaVirtualTransportListRoutes.js](../api/routes/lomodeboaVirtualTransportListRoutes.js).

**Controller:** [api/controllers/lomodeboaVirtualTransportListController.js](../api/controllers/lomodeboaVirtualTransportListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/client/:id/:company`

**Registration:** mounted.

**Handler:** `lomodeboaClientControllers.getClientById`. Middleware: `local`. Roles: `admin`, `agent`.

**Path parameters inferred:** `company`, `id`.

**Route source:** [api/routes/lomodeboaClientRoutes.js](../api/routes/lomodeboaClientRoutes.js).

**Controller:** [api/controllers/lomodeboaClientController.js](../api/controllers/lomodeboaClientController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/tour/nextbookedtour`

**Registration:** mounted.

**Handler:** `nextBookedTour.getNextBookedTour`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/tours/lomodeboaNextBookedTour.js](../api/controllers/tours/lomodeboaNextBookedTour.js).

**Frontend call sites:** `src/components/MyNextConfirmTrip.vue:106`.

## POST `/lomodeboa/admin/booking/pay/packages`

**Registration:** mounted.

**Handler:** `lomodeboaPackagesController.payBookingPackages`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `automatic_booking`, `boxes`, `code`, `companyId`, `folders`, `idTrack`, `passangers`, `payment`, `tourId`, `track`, `trackCities`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaPackagesController.js](../api/controllers/lomodeboaPackagesController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/admin/tour/reload/packages/:idTour/:tramo/:idUser/:code`

**Registration:** mounted.

**Handler:** `lomodeboaPackagesController.getReloadPackagesOfTour`. Middleware: `local`. Roles: `admin`.

**Path parameters inferred:** `code`, `global`, `idTour`, `idUser`, `tramo`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaPackagesController.js](../api/controllers/lomodeboaPackagesController.js).

**Frontend call sites:** `src/components/booking/BookingPackages.vue:805`.

## POST `/lomodeboa/admin/folder/booking`

**Registration:** mounted.

**Handler:** `lomodeboaPackagesController.bookingFolder`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `box`, `tourId`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaPackagesController.js](../api/controllers/lomodeboaPackagesController.js).

**Frontend call sites:** `src/components/booking/BookingPackages.vue:1229`.

## POST `/lomodeboa/admin/box/booking`

**Registration:** mounted.

**Handler:** `lomodeboaPackagesController.bookingBox`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `box`, `tourId`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaPackagesController.js](../api/controllers/lomodeboaPackagesController.js).

**Frontend call sites:** `src/components/booking/BookingPackages.vue:1211`.

## GET `/lomodeboa/admin/tour/packages/:idTour/:tramo/:idUser/:code/:global`

**Registration:** mounted.

**Handler:** `lomodeboaPackagesController.getPackagesOfTour`. Middleware: `local`. Roles: `admin`.

**Path parameters inferred:** `code`, `global`, `idTour`, `idUser`, `tramo`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaPackagesController.js](../api/controllers/lomodeboaPackagesController.js).

**Frontend call sites:** `src/components/booking/BookingPackages.vue:1042`; `src/components/booking/BookingPackages.vue:1132`.

## POST `/lomodeboa/schedule/packages/find`

**Registration:** mounted.

**Handler:** `lomodeboaPackagesController.searchSchedulesPackages`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `companyId`, `date_salida`, `destino`, `global`, `length`, `salida`, `shipment`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaPackagesController.js](../api/controllers/lomodeboaPackagesController.js).

**Frontend call sites:** `src/components/search/schedule/SearchSchedule.vue:1019`.

## POST `/lomodeboa/schedule/find`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.searchSchedules`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `companyId`, `date_salida`, `destino`, `global`, `length`, `numberSeatsRequest`, `salida`, `shipment`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

**Frontend call sites:** `src/components/search/schedule/SearchSchedule.vue:1019`.

## POST `/lomodeboa/admin/booking/new`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.createBooking`. Middleware: `local`. Roles: `admin`, `agent`, `global`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/seat/booking`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.bookingSeat`. Middleware: `local`. Roles: `admin`, `agent`, `global`.

**Body fields inferred:** `seat`, `tourId`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

**Frontend call sites:** `src/components/booking/Booking.vue:1092`.

## GET `/lomodeboa/admin/tour/seats/:idTour/:tramo/:idUser/:code/:global`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.getSeatsOfTour`. Middleware: `local`. Roles: `admin`, `agent`, `global`.

**Path parameters inferred:** `code`, `global`, `idTour`, `idUser`, `tramo`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

**Frontend call sites:** `src/components/booking/Booking.vue:936`; `src/components/booking/Booking.vue:1035`.

## GET `/lomodeboa/admin/tour/reload/seats/:idTour/:tramo/:idUser/:code`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.getReloadSeatsOfTour`. Middleware: `local`. Roles: `admin`, `agent`, `global`.

**Path parameters inferred:** `code`, `global`, `idTour`, `idUser`, `tramo`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

**Frontend call sites:** `src/components/booking/Booking.vue:716`.

## POST `/lomodeboa/admin/seat/booking/pay`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.payBookingSeat`. Middleware: `local`. Roles: `admin`, `agent`, `global`.

**Body fields inferred:** `automatic_booking`, `code`, `companyId`, `idTrack`, `passangers`, `payment`, `tourId`, `track`, `trackCities`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/seat/unbooking`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.unBookingSeat`. Middleware: `local`. Roles: `admin`, `agent`, `global`.

**Body fields inferred:** `seat`, `tourId`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/tour/change_in_tour`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.changeInTour`. Middleware: `local`. Roles: `admin`, `agent`.

**Body fields inferred:** `attr`, `tourId`, `value`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/schedule/find/oneday`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.searchSchedulesOneDay`. Middleware: `local`. Roles: `admin`, `agent`, `global`.

**Body fields inferred:** `companyId`, `date_salida`, `length`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/schedule/find/tours/filter`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.getToursForCompanyFilter`. Middleware: `local`. Roles: `admin`, `agent`, `global`.

**Body fields inferred:** `active`, `cancelled`, `companyId`, `date_salida`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

**Frontend call sites:** `src/components/admin/route/myTours/ToursHistory.vue:116`; `src/components/admin/route/myTours/listTours.vue:159`.

## POST `/lomodeboa/schedule/find/tours/getone`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.getOneTour`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `client`, `counter`, `id`, `trackId`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

**Frontend call sites:** `src/components/offer/OfferTrip.vue:313`; `src/components/booking/InfoTrip.vue:284`; `src/components/admin/messages/Notification.vue:551`; `src/components/admin/route/myTours/PlanTour.vue:189`; `src/components/admin/route/myTours/MyTour.vue:234`.

## POST `/lomodeboa/schedule/find/tours/getone/next`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.getOneTourNext`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `client`, `companyId`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

**Frontend call sites:** `src/components/admin/route/myTours/MyNextPlanTour.vue:240`.

## POST `/lomodeboa/admin/tickets/find`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.findTickets`. Middleware: `local`. Roles: `admin`, `agent`.

**Body fields inferred:** `agent`, `codeTicket`, `companyId`, `indexOf`, `length`, `passanger`, `shortdate`, `shortdateF`, `since`, `tour`, `track`, `unity`, `until`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

**Frontend call sites:** `src/components/offer/OfferTrip.vue:537`.

## POST `/lomodeboa/admin/tickets/getTicket`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.getTicket`. Middleware: `local`. Roles: `admin`, `agent`.

**Body fields inferred:** `_id`, `idTicket`, `idTour`, `route`, `seats`, `unity`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/tickets/cancel`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.cancelTicket`. Middleware: `local`. Roles: `admin`, `agent`.

**Body fields inferred:** `idTicket`, `idTour`, `number`, `value`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/seat/rebooking`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.reBookingSeat`. Middleware: `local`. Roles: `admin`, `agent`.

**Body fields inferred:** `newBkt`, `oldBkt`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/admin/tour/infotrack/:idTour/:tramo/:global`

**Registration:** mounted.

**Handler:** `lomodeboaHorarioListControllers.getTrackInfoFromTour`. Middleware: `local`. Roles: `admin`, `agent`.

**Path parameters inferred:** `global`, `idTour`, `idUser`, `tramo`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/lomodeboaHorarioListController.js](../api/controllers/lomodeboaHorarioListController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/seats/update`

**Registration:** mounted.

**Handler:** `updateTourService.updateSeats`. Middleware: `local`. Roles: `admin`.

**Route source:** [api/routes/lomodeboaHorarioListRoutes.js](../api/routes/lomodeboaHorarioListRoutes.js).

**Controller:** [api/controllers/tours/lomodeboaEditTourService.js](../api/controllers/tours/lomodeboaEditTourService.js).

**Frontend call sites:** `src/components/admin/route/trip/edit/EditSeats.vue:125`.

## POST `/lomodeboa/newoffer`

**Registration:** mounted.

**Handler:** `lomodeboaOfferValidationsController.addTourOffer`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `arrival`, `comment`, `company`, `dateOffer`, `dateTour`, `idTourDriver`, `idTourUser`, `idTrack`, `origin`, `zoneName`.

**Route source:** [api/routes/offer/lomodeboaOfferValidationsRoutes.js](../api/routes/offer/lomodeboaOfferValidationsRoutes.js).

**Controller:** [api/controllers/offer/lomodeboaOfferValidationsController.js](../api/controllers/offer/lomodeboaOfferValidationsController.js).

**Frontend call sites:** `src/components/offer/OfferTrip.vue:469`.

## POST `/lomodeboa/isofferdone`

**Registration:** mounted.

**Handler:** `lomodeboaOfferValidationsController.isOfferDone`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `idTourDriver`, `idTourUser`.

**Route source:** [api/routes/offer/lomodeboaOfferValidationsRoutes.js](../api/routes/offer/lomodeboaOfferValidationsRoutes.js).

**Controller:** [api/controllers/offer/lomodeboaOfferValidationsController.js](../api/controllers/offer/lomodeboaOfferValidationsController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/rejectoffer`

**Registration:** mounted.

**Handler:** `lomodeboaOfferValidationsController.rejectOffer`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `idTourDriver`, `idTourUser`.

**Route source:** [api/routes/offer/lomodeboaOfferValidationsRoutes.js](../api/routes/offer/lomodeboaOfferValidationsRoutes.js).

**Controller:** [api/controllers/offer/lomodeboaOfferValidationsController.js](../api/controllers/offer/lomodeboaOfferValidationsController.js).

**Frontend call sites:** `src/components/admin/messages/Notification.vue:566`.

## POST `/lomodeboa/tourofferstatus`

**Registration:** mounted.

**Handler:** `lomodeboaOfferValidationsController.getTourOfferStatus`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `idTourDriver`, `idTourUser`.

**Route source:** [api/routes/offer/lomodeboaOfferValidationsRoutes.js](../api/routes/offer/lomodeboaOfferValidationsRoutes.js).

**Controller:** [api/controllers/offer/lomodeboaOfferValidationsController.js](../api/controllers/offer/lomodeboaOfferValidationsController.js).

**Frontend call sites:** `src/components/admin/messages/Notification.vue:655`.

## POST `/lomodeboa/offer/match`

**Registration:** mounted.

**Handler:** `lomodeboaOfferController.getMatchTrips`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `companyId`, `date_salida`, `destino`, `hora`, `length`, `numberSeatsRequest`, `salida`, `shipment`.

**Route source:** [api/routes/offer/lomodeboaOfferRoutes.js](../api/routes/offer/lomodeboaOfferRoutes.js).

**Controller:** [api/controllers/offer/lomodeboaOfferController.js](../api/controllers/offer/lomodeboaOfferController.js).

**Frontend call sites:** `src/components/offer/OfferTrip.vue:420`.

## POST `/lomodeboa/external/booking`

**Registration:** mounted.

**Handler:** `lomodeboaBookingController.booking`. Middleware: `local`. Roles: `admin`.

**Route source:** [api/routes/externalBooking/lomodeboaExternalBookingListRoutes.js](../api/routes/externalBooking/lomodeboaExternalBookingListRoutes.js).

**Controller:** [api/controllers/externalBooking/lomodeboaBookingController.js](../api/controllers/externalBooking/lomodeboaBookingController.js).

**Frontend call sites:** `src/components/booking/BookingPackages.vue:955`; `src/components/booking/Booking.vue:856`.

## GET `/lomodeboa/external/booking/find/:idBooking`

**Registration:** mounted.

**Handler:** `lomodeboaTicketsBookingController.getBooking`. Middleware: `local`. Roles: `admin`.

**Path parameters inferred:** `idBooking`.

**Route source:** [api/routes/externalBooking/lomodeboaExternalBookingListRoutes.js](../api/routes/externalBooking/lomodeboaExternalBookingListRoutes.js).

**Controller:** [api/controllers/externalBooking/lomodeboaTicketsBookingController.js](../api/controllers/externalBooking/lomodeboaTicketsBookingController.js).

**Frontend call sites:** `src/components/admin/messages/Notification.vue:581`; `src/components/ticket/Tickets.vue:502`.

## POST `/lomodeboa/external/responserequestbooking`

**Registration:** mounted.

**Handler:** `lomodeboaBookingController.responseRequestBooking`. Middleware: `local`. Roles: `admin`.

**Route source:** [api/routes/externalBooking/lomodeboaExternalBookingListRoutes.js](../api/routes/externalBooking/lomodeboaExternalBookingListRoutes.js).

**Controller:** [api/controllers/externalBooking/lomodeboaBookingController.js](../api/controllers/externalBooking/lomodeboaBookingController.js).

**Frontend call sites:** `src/components/admin/messages/Notification.vue:683`.

## POST `/lomodeboa/external/checkreqstatusbooking`

**Registration:** mounted.

**Handler:** `lomodeboaBookingController.checkReqStatusBooking`. Middleware: `local`. Roles: `admin`.

**Route source:** [api/routes/externalBooking/lomodeboaExternalBookingListRoutes.js](../api/routes/externalBooking/lomodeboaExternalBookingListRoutes.js).

**Controller:** [api/controllers/externalBooking/lomodeboaBookingController.js](../api/controllers/externalBooking/lomodeboaBookingController.js).

**Frontend call sites:** `src/components/admin/messages/Notification.vue:631`.

## POST `/lomodeboa/external/checkoverlapbooking`

**Registration:** mounted.

**Handler:** `lomodeboaBookingController.checkOverlpaBooking`. Middleware: `local`. Roles: `admin`.

**Route source:** [api/routes/externalBooking/lomodeboaExternalBookingListRoutes.js](../api/routes/externalBooking/lomodeboaExternalBookingListRoutes.js).

**Controller:** [api/controllers/externalBooking/lomodeboaBookingController.js](../api/controllers/externalBooking/lomodeboaBookingController.js).

**Frontend call sites:** `src/components/offer/OfferTrip.vue:508`; `src/components/booking/InfoTrip.vue:341`.

## POST `/lomodeboa/canceltour`

**Registration:** mounted.

**Handler:** `lomodeboaCancellationsControllers.cancelTour`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `idTour`, `reason`, `sanction`.

**Route source:** [api/routes/cancellations/lomodeboaCancellationsListRoutes.js](../api/routes/cancellations/lomodeboaCancellationsListRoutes.js).

**Controller:** [api/controllers/cancellations/lomodeboaCancellationsController.js](../api/controllers/cancellations/lomodeboaCancellationsController.js).

**Frontend call sites:** `src/components/admin/route/myTours/MyTour.vue:293`.

## POST `/lomodeboa/cancelbooking`

**Registration:** mounted.

**Handler:** `lomodeboaCancellationsControllers.cancelBooking`. Middleware: `local`. Roles: `admin`.

**Route source:** [api/routes/cancellations/lomodeboaCancellationsListRoutes.js](../api/routes/cancellations/lomodeboaCancellationsListRoutes.js).

**Controller:** [api/controllers/cancellations/lomodeboaCancellationsController.js](../api/controllers/cancellations/lomodeboaCancellationsController.js).

**Frontend call sites:** `src/components/ticket/Tickets.vue:447`.

## POST `/lomodeboa/phonevalidation`

**Registration:** mounted.

**Handler:** `lomodeboaSMSControllers.smsPhoneValRequest`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `client`, `requestId`, `request_id`, `status`.

**Route source:** [api/routes/messages/lomodeboaSMSListRoutes.js](../api/routes/messages/lomodeboaSMSListRoutes.js).

**Controller:** [api/controllers/messages/lomodeboaSMSController.js](../api/controllers/messages/lomodeboaSMSController.js).

**Frontend call sites:** `src/components/admin/Dashboard.vue:459`; `src/components/admin/settings/CertificationsSettings.vue:385`; `src/components/admin/settings/CertificationsSettings.vue:414`; `src/components/account/ValidPhone.vue:105`.

## POST `/lomodeboa/phonevalresponse`

**Registration:** mounted.

**Handler:** `lomodeboaSMSControllers.smsPhoneValResponse`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `client`, `code`, `requestId`, `status`.

**Route source:** [api/routes/messages/lomodeboaSMSListRoutes.js](../api/routes/messages/lomodeboaSMSListRoutes.js).

**Controller:** [api/controllers/messages/lomodeboaSMSController.js](../api/controllers/messages/lomodeboaSMSController.js).

**Frontend call sites:** `src/components/account/ValidPhone.vue:139`.

## POST `/lomodeboa/newnotification`

**Registration:** mounted.

**Handler:** `lomodeboaMessagesControllers.newNotification`. Middleware: `local`. Roles: `admin`.

**Route source:** [api/routes/messages/lomodeboaMessagesListRoutes.js](../api/routes/messages/lomodeboaMessagesListRoutes.js).

**Controller:** [api/controllers/messages/lomodeboaMessagesController.js](../api/controllers/messages/lomodeboaMessagesController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/setstatusmessages`

**Registration:** mounted.

**Handler:** `lomodeboaMessagesControllers.checkExistUnReadMessages`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `amount`, `receiver`.

**Route source:** [api/routes/messages/lomodeboaMessagesListRoutes.js](../api/routes/messages/lomodeboaMessagesListRoutes.js).

**Controller:** [api/controllers/messages/lomodeboaMessagesController.js](../api/controllers/messages/lomodeboaMessagesController.js).

**Frontend call sites:** `src/store.js:257`.

## POST `/lomodeboa/usermessages`

**Registration:** mounted.

**Handler:** `lomodeboaMessagesControllers.getMessagesByUser`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `amount`, `receiver`.

**Route source:** [api/routes/messages/lomodeboaMessagesListRoutes.js](../api/routes/messages/lomodeboaMessagesListRoutes.js).

**Controller:** [api/controllers/messages/lomodeboaMessagesController.js](../api/controllers/messages/lomodeboaMessagesController.js).

**Frontend call sites:** `src/components/MainDriver.vue:217`; `src/components/admin/Dashboard.vue:579`; `src/components/admin/messages/ListMessages.vue:110`.

## POST `/lomodeboa/message`

**Registration:** mounted.

**Handler:** `lomodeboaMessagesControllers.getMessageById`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `id`, `idUsuario`.

**Route source:** [api/routes/messages/lomodeboaMessagesListRoutes.js](../api/routes/messages/lomodeboaMessagesListRoutes.js).

**Controller:** [api/controllers/messages/lomodeboaMessagesController.js](../api/controllers/messages/lomodeboaMessagesController.js).

**Frontend call sites:** `src/components/admin/settings/CommentsInput.vue:255`; `src/components/admin/messages/Chat.vue:356`; `src/components/admin/messages/Notification.vue:841`; `src/components/admin/evaluate/Evaluate.vue:327`; `src/components/ticket/Tickets.vue:474`.

## POST `/lomodeboa/setasread`

**Registration:** mounted.

**Handler:** `lomodeboaMessagesControllers.setMessageAsRead`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `id`.

**Route source:** [api/routes/messages/lomodeboaMessagesListRoutes.js](../api/routes/messages/lomodeboaMessagesListRoutes.js).

**Controller:** [api/controllers/messages/lomodeboaMessagesController.js](../api/controllers/messages/lomodeboaMessagesController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/newchat`

**Registration:** mounted.

**Handler:** `lomodeboaMessagesControllers.newChat`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `arrival`, `dateTour`, `departure`, `idTour`, `idTrack`, `message`, `origin`, `receiver`, `sender`, `senderName`, `zoneName`.

**Route source:** [api/routes/messages/lomodeboaMessagesListRoutes.js](../api/routes/messages/lomodeboaMessagesListRoutes.js).

**Controller:** [api/controllers/messages/lomodeboaMessagesController.js](../api/controllers/messages/lomodeboaMessagesController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/updatechat`

**Registration:** mounted.

**Handler:** `lomodeboaMessagesControllers.updateChat`. Middleware: `local`. Roles: `admin`.

**Route source:** [api/routes/messages/lomodeboaMessagesListRoutes.js](../api/routes/messages/lomodeboaMessagesListRoutes.js).

**Controller:** [api/controllers/messages/lomodeboaMessagesController.js](../api/controllers/messages/lomodeboaMessagesController.js).

**Frontend call sites:** `src/components/admin/messages/Chat.vue:452`.

## POST `/lomodeboa/writeto`

**Registration:** mounted.

**Handler:** `lomodeboaMessagesControllers.writeTo`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `arrival`, `dateTour`, `departure`, `idTour`, `idTrack`, `origin`, `receiver`, `sender`, `zoneName`.

**Route source:** [api/routes/messages/lomodeboaMessagesListRoutes.js](../api/routes/messages/lomodeboaMessagesListRoutes.js).

**Controller:** [api/controllers/messages/lomodeboaMessagesController.js](../api/controllers/messages/lomodeboaMessagesController.js).

**Frontend call sites:** `src/components/myComponents/ListButtonsWriteTo.vue:78`.

## POST `/lomodeboa/newdonate`

**Registration:** mounted.

**Handler:** `lomodeboaDonateControllers.addDonate`. Middleware: `local`. Roles: `admin`.

**Route source:** [api/routes/donate/lomodeboaDonateListRoute.js](../api/routes/donate/lomodeboaDonateListRoute.js).

**Controller:** [api/controllers/donate/lomodeboaDonateController.js](../api/controllers/donate/lomodeboaDonateController.js).

**Frontend call sites:** `src/components/we/ThankYou.vue:196`.

## GET `/lomodeboa/admin/settings/accounting_methods/country/:country`

**Registration:** mounted.

**Handler:** `lomodeboaSettingsCompanyController.getAccountingMethodsByCountry`. Middleware: `local`. Roles: `admin`.

**Path parameters inferred:** `country`.

**Route source:** [api/routes/admin/lomodeboaSettingsRoutes.js](../api/routes/admin/lomodeboaSettingsRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaSettingsCompanyController.js](../api/controllers/admin/lomodeboaSettingsCompanyController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/subscribe`

**Registration:** mounted.

**Handler:** `lomodeboaSubscribeController.subscribe`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `method`, `subscription`, `userId`.

**Route source:** [api/routes/admin/lomodeboaSettingsRoutes.js](../api/routes/admin/lomodeboaSettingsRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaSubscribeController.js](../api/controllers/admin/lomodeboaSubscribeController.js).

**Frontend call sites:** `src/worker/main.js:67`.

## GET `/lomodeboa/admin/settings`

**Registration:** mounted.

**Handler:** `lomodeboaSettingsController.getSettings`. Middleware: `local`. Roles: `admin`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaSettingsController.js](../api/controllers/admin/lomodeboaSettingsController.js).

**Frontend call sites:** `src/components/booking/SummaryPricesTrip.vue:272`; `src/components/admin/route/trip/Prices.vue:377`; `src/components/admin/route/trip/PackagePrices.vue:146`.

## POST `/lomodeboa/routes/new`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.newRoute`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `data`, `userId`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/routes/update`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.updateRoute`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `data`, `userId`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/routes/delete`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.deleteRoute`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `trayecto`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/admin/company/:id`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.findCompany`. Middleware: `local`. Roles: `admin`, `agent`.

**Path parameters inferred:** `id`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

**Frontend call sites:** `src/store.js:206`; `src/store.js:380`; `src/components/booking/BookingPackages.vue:1399`; `src/components/booking/Booking.vue:1215`; `src/components/admin/settings/RegionSettings.vue:320`; `src/components/admin/settings/PreferenceSettings.vue:289`; `src/components/admin/settings/CertificationsSettings.vue:597`; `src/components/admin/settings/PayoutSettings.vue:239`; `src/components/admin/settings/ProfileSettings.vue:631`; `src/components/admin/route/trip/Comment.vue:559`.

## POST `/lomodeboa/admin/company`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.updateInfoCompany`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `data`, `email`, `id`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

**Frontend call sites:** `src/components/admin/settings/RegionSettings.vue:269`; `src/components/admin/settings/RegionSettings.vue:289`; `src/components/admin/settings/RegionSettings.vue:300`; `src/components/admin/settings/PreferenceSettings.vue:274`; `src/components/admin/settings/CertificationsSettings.vue:493`; `src/components/admin/settings/PayoutSettings.vue:226`; `src/components/admin/settings/ProfileSettings.vue:549`; `src/components/admin/settings/ProfileSettings.vue:573`; `src/components/admin/settings/ProfileSettings.vue:585`.

## POST `/lomodeboa/upload`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.upload`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `mv`, `nameFile`, `type`, `typeDoc`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

**Frontend call sites:** `src/components/admin/settings/ProfileSettings.vue:415`.

## POST `/lomodeboa/admin/driver/new`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.newDriver`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `driver`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/driver/update`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.updateDriver`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `driver`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/driver/delete`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.deleteDriver`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `driver`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/transport/new`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.newTransportUnity`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `transports`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/transport/update`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.updateTransportUnity`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `transports`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/transport/delete`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.deleteTransportUnity`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `transport`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/template/new`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.newTemplate`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `templates`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/template/update`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.updateTemplate`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `templates`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/template/delete`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.deleteTemplate`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `_id`, `companyId`, `template`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/price/new`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.newPrice`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `route`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/price/update`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.updatePrice`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `prices`, `route`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/admin/price/delete`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.deletePrice`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `companyId`, `price`, `route`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## GET `/lomodeboa/admin/find/route/:id/:route`

**Registration:** mounted.

**Handler:** `lomodeboaAdminController.findRoute`. Middleware: `local`. Roles: `admin`, `agent`.

**Path parameters inferred:** `id`, `route`.

**Route source:** [api/routes/admin/lomodeboaAdminRoutes.js](../api/routes/admin/lomodeboaAdminRoutes.js).

**Controller:** [api/controllers/admin/lomodeboaAdminController.js](../api/controllers/admin/lomodeboaAdminController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/rating`

**Registration:** mounted.

**Handler:** `lomodeboaRatingsControllers.rating`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `comment`, `evaluated`, `evaluator`, `ranking`, `ranking_driver`, `tour`.

**Route source:** [api/routes/ratings/lomodeboaRatingsListRoutes.js](../api/routes/ratings/lomodeboaRatingsListRoutes.js).

**Controller:** [api/controllers/ratings/lomodeboaRatingsController.js](../api/controllers/ratings/lomodeboaRatingsController.js).

**Frontend call sites:** `src/components/admin/evaluate/Evaluate.vue:276`.

## POST `/lomodeboa/receivedratings`

**Registration:** mounted.

**Handler:** `lomodeboaRatingsControllers.getReceivedRatesByUserId`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `company`.

**Route source:** [api/routes/ratings/lomodeboaRatingsListRoutes.js](../api/routes/ratings/lomodeboaRatingsListRoutes.js).

**Controller:** [api/controllers/ratings/lomodeboaRatingsController.js](../api/controllers/ratings/lomodeboaRatingsController.js).

**Frontend call sites:** `src/components/admin/settings/CommentsInput.vue:230`; `src/components/profile/Reviews.vue:206`.

## POST `/lomodeboa/doneratings`

**Registration:** mounted.

**Handler:** `lomodeboaRatingsControllers.getDoneRatesByUserId`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `company`.

**Route source:** [api/routes/ratings/lomodeboaRatingsListRoutes.js](../api/routes/ratings/lomodeboaRatingsListRoutes.js).

**Controller:** [api/controllers/ratings/lomodeboaRatingsController.js](../api/controllers/ratings/lomodeboaRatingsController.js).

**Frontend call sites:** `src/components/admin/settings/CommentsOutput.vue:170`.

## POST `/lomodeboa/isdone`

**Registration:** mounted.

**Handler:** `lomodeboaRatingsControllers.isEvaluationDone`. Middleware: `local`. Roles: `admin`.

**Body fields inferred:** `evaluated`, `evaluator`, `tour`.

**Route source:** [api/routes/ratings/lomodeboaRatingsListRoutes.js](../api/routes/ratings/lomodeboaRatingsListRoutes.js).

**Controller:** [api/controllers/ratings/lomodeboaRatingsController.js](../api/controllers/ratings/lomodeboaRatingsController.js).

**Frontend call sites:** `src/components/admin/evaluate/Evaluate.vue:243`.

## GET `/lomodeboa/global/list/companies`

**Registration:** mounted.

**Handler:** `lomodeboaGlobalController.listAllCompanies`. Middleware: `local`. Roles: `global`, `super`.

**Route source:** [api/routes/global/lomodeboaGlobalRoutes.js](../api/routes/global/lomodeboaGlobalRoutes.js).

**Controller:** [api/controllers/global/lomodeboaGlobalController.js](../api/controllers/global/lomodeboaGlobalController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/global/all/tours`

**Registration:** mounted.

**Handler:** `lomodeboaGlobalController.getNextToursAllCompanies`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `dateEnd`, `departure`, `global`, `length`, `next`.

**Route source:** [api/routes/global/lomodeboaGlobalRoutes.js](../api/routes/global/lomodeboaGlobalRoutes.js).

**Controller:** [api/controllers/global/lomodeboaGlobalController.js](../api/controllers/global/lomodeboaGlobalController.js).

No frontend call site identified by this review. This is not proof of disuse; some operations are called internally by the backend.

## POST `/lomodeboa/global/all/tracks`

**Registration:** mounted.

**Handler:** `lomodeboaGlobalController.getAllNextTours`. Middleware: `none`. Roles: none extracted.

**Body fields inferred:** `dateEnd`, `departure`, `length`.

**Route source:** [api/routes/global/lomodeboaGlobalRoutes.js](../api/routes/global/lomodeboaGlobalRoutes.js).

**Controller:** [api/controllers/global/lomodeboaGlobalController.js](../api/controllers/global/lomodeboaGlobalController.js).

**Frontend call sites:** `src/components/MainDriver.vue:330`; `src/components/RequestTours.vue:70`; `src/components/NextDepartures.vue:62`.

## GET `/lomodeboa/profile/:idCompany`

**Registration:** mounted.

**Handler:** `lomodeboaGlobalController.getProfile`. Middleware: `none`. Roles: none extracted.

**Path parameters inferred:** `idCompany`.

**Route source:** [api/routes/global/lomodeboaGlobalRoutes.js](../api/routes/global/lomodeboaGlobalRoutes.js).

**Controller:** [api/controllers/global/lomodeboaGlobalController.js](../api/controllers/global/lomodeboaGlobalController.js).

**Frontend call sites:** `src/components/admin/settings/CommentsOutput.vue:195`; `src/components/admin/settings/CommentsInput.vue:244`; `src/components/profile/PublicProfile.vue:231`; `src/components/profile/Reviews.vue:223`.
