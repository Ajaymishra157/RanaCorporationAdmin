// export const BASE_URL = 'https://admin.easyreppo.in/new_api/';
// export const BASE_URL = 'https://admin.easyreppo.in/api-1.0/';
export const BASE_URL = 'https://ranacorporation.webmastersinfotech.com/admin/api-1.0/';
// export const BASE_URL = 'https://admin.easyreppo.in/new_api_dev/';


export const IMAGE_BASE_URL = 'https://ranacorporation.webmastersinfotech.com/';


// ✅ Helper function to get full image URL
export const getImageUrl = (relativePath = '') => {
  if (!relativePath || typeof relativePath !== 'string') return null;
  return `${IMAGE_BASE_URL}${encodeURI(relativePath)}`;
};

export const getImageSource = (path, fallback = null) => {
  if (!path || typeof path !== 'string') {
    return fallback; // e.g., require('../assets/default_user.png')
  }

  if (path.startsWith('data:image/') || path.startsWith('http')) {
    return { uri: path };
  }

  return { uri: `${IMAGE_BASE_URL}${encodeURI(path)}` };
};


export const ENDPOINTS = {
  LOGIN: `${BASE_URL}login.php`,
  List_Staff: `${BASE_URL}list_staff.php`,
  Add_Staff: `${BASE_URL}add_staff.php`,
  Staff_Schedule_List: `${BASE_URL}list_schedule.php`,
  Add_Schedule: `${BASE_URL}add_schedule.php`,
  search_history_paginate: `${BASE_URL}search_history_paginate.php`,
  Delete_Staff: `${BASE_URL}delete_staff.php`,
  Update_Staff: `${BASE_URL}update_staff.php`,
  Delete_Schedule: `${BASE_URL}delete_schedule.php`,
  Update_Schedule: `${BASE_URL}update_schedule.php`,
  Intimation_Vehicle: `${BASE_URL}intimation_vehicle.php`,
  Add_Intimation: `${BASE_URL}add_intimation.php`,
  Search_Schedule: `${BASE_URL}search_schedule.php`,
  Area_list: `${BASE_URL}area_list.php`,
  Add_Area: `${BASE_URL}add_area.php`,
  Intimation_List: `${BASE_URL}intimation_list.php`,
  Delete_Area: `${BASE_URL}delete_area.php`,
  Update_Area: `${BASE_URL}update_area.php`,
  Mail_Send_Pdf: `${BASE_URL}mail_send_pdf.php`,
  reset_Device_Id: `${BASE_URL}reset_device.php`,
  Staff_Internet_Access: `${BASE_URL}staff_internet_access.php`,
  Staff_Account_Status: `${BASE_URL}staff_account_status.php`,
  finance_update: `${BASE_URL}finance_update.php`,
  Search_Vehicle: `${BASE_URL}search_vehicle.php`,
  AddSubAdmin_History: `${BASE_URL}add_sub_admin_vehicle_history.php`,
  Agency_List: `${BASE_URL}agency_list.php`,
  List_Staff_Subadmin: `${BASE_URL}list_agency_subadmin.php`,
  Add_Agency_Staff: `${BASE_URL}add_agency_staff.php`,
  Staff_Agency_Delete: `${BASE_URL}staff_agency_delete.php`,
  Staff_Agency_Logout: `${BASE_URL}staff_agency_logout.php`,
  update_agency_staff: `${BASE_URL}update_agency_staff.php`,
  Vehicle_Count: `${BASE_URL}vehicle_count.php`,
  Add_Staff_Permission: `${BASE_URL}add_staff_permission.php`,
  List_Staff_Permission: `${BASE_URL}list_staff_permission.php`,
  Update_Staff_Permission: `${BASE_URL}update_staff_permission.php`,
  add_rent_agency: `${BASE_URL}add_rent_agency.php`,
  Update_rent_agency: `${BASE_URL}update_rent_agency.php`,
  delete_rent_agency: `${BASE_URL}delete_rent_agency.php`,
  status_rent_agency: `${BASE_URL}status_rent_agency.php`,
  single_add_vehicle_list: `${BASE_URL}single_add_vehicle_list.php`,
  add_vehicle_details: `${BASE_URL}add_vehicle_details.php`,
  update_vehicle_details: `${BASE_URL}update_vehicle_details.php`,
  delete_vehicle_details: `${BASE_URL}delete_vehicle_details.php`,
  subAdmin_Vehicle_History: `${BASE_URL}subadmin_vehicle_history.php`,
  easyreppo_finance_update: `${BASE_URL}easyreppo_finance_update.php`,
  search_history_search: `${BASE_URL}search_history_search.php`,
  add_staff_vehicle_records: `${BASE_URL}add_staff_vehicle_records.php`,
  list_staff_vehicle_records: `${BASE_URL}list_staff_vehicle_records.php`,
  app_setting_time: `${BASE_URL}app_setting_time.php`,
  update_time_setting: `${BASE_URL}update_time_setting.php`,



  Finance_List: (rentAgencyId, staff_id) =>
    `${BASE_URL}finance_list.php?rent_agency_id=${rentAgencyId}&staff_id=${staff_id}`,

  ICard: (userId, type) => `${BASE_URL}icard.php?user_id=${userId}&type=${type}`,










































};



