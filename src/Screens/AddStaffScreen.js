import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View,
  Modal,
  PermissionsAndroid,
  Platform,
  Image
} from 'react-native';
import React, { useEffect, useState } from 'react';
import colors from '../CommonFiles/Colors';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { ENDPOINTS } from '../CommonFiles/Constant';
import DeviceInfo from 'react-native-device-info';
import ImagePicker from 'react-native-image-crop-picker';
import RNFS from 'react-native-fs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Entypo from 'react-native-vector-icons/Entypo';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const AddStaffScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {
    staff_id,
    staff_name,
    staff_email,
    staff_mobile,
    staff_address,
    staff_password,
    staff_type,
    team_name,
    bank_name,
    bank_holder_name,
    account_no,
    ifsc_code,
    alternate_number,
    aadhar_front,
    aadhaar_back,
    pan_card,
    dra_certificate,

  } = route.params || {};

  // State variables for inputs
  const [staffName, setStaffName] = useState(staff_name || '');
  const [staffEmail, setStaffEmail] = useState(staff_email || '');
  const [staffMobile, setStaffMobile] = useState(staff_mobile || '');
  const [staffAddress, setStaffAddress] = useState(staff_address || '');
  const [staffPassword, setStaffPassword] = useState(staff_password || '');

  const [teamName, setTeamName] = useState(team_name || '');
  const [alternateNumber, setAlternateNumber] = useState(alternate_number || '');
  const [bankName, setBankName] = useState(bank_name || '');
  const [bankHolderName, setBankHolderName] = useState(bank_holder_name || '');
  const [accountNo, setAccountNo] = useState(account_no || '');
  const [ifscCode, setIfscCode] = useState(ifsc_code || '');

  const [aadharFront, setAadharFront] = useState(aadhar_front || null);
  const [aadharBack, setAadharBack] = useState(aadhaar_back || null);
  const [panCard, setPanCard] = useState(pan_card || null);
  const [draCertificate, setDraCertificate] = useState(dra_certificate || null);

  // New state variables to track which images were updated
  const [isAadharFrontUpdated, setIsAadharFrontUpdated] = useState(false);
  const [isAadharBackUpdated, setIsAadharBackUpdated] = useState(false);
  const [isPanCardUpdated, setIsPanCardUpdated] = useState(false);
  const [isDraCertificateUpdated, setIsDraCertificateUpdated] = useState(false);



  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [currentPreviewImage, setCurrentPreviewImage] = useState(null);
  const [currentImageTitle, setCurrentImageTitle] = useState('');

  const User = require('../assets/images/account.png');





  const [staffId, setstaffId] = useState(staff_id || '');

  const [PermissionId, setPermissionId] = useState('');

  const [scheduleType, setScheduleType] = useState('1 day');

  const [showPassword, setShowPassword] = useState(false);

  const [StaffLoading, setStaffLoading] = useState(false);

  const [userType, setUsertype] = useState(null);

  const [permissions, setPermissions] = useState({});

  const [loading, setLoading] = useState(false);

  const fetchPermissions = async () => {
    setLoading(true);
    try {
      const staff_id = await AsyncStorage.getItem('staff_id');
      if (!staff_id) {
        console.warn('No staff_id found');
        setPermissions({});
        setLoading(false);
        return;
      }
      const response = await fetch(ENDPOINTS.List_Staff_Permission, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staff_id }),
      });

      const result = await response.json();

      if (result.code === 200 && result.payload) {
        const permData = {};

        result.payload.forEach(item => {
          // Convert menu name to lowercase key
          const menuName = item.menu_name.toLowerCase();

          // Split permissions, convert to lowercase, trim spaces
          const permsArray = item.menu_permission
            .split(',')
            .map(p => p.trim().toLowerCase());

          // Create boolean map for this menu
          const permsObject = {};
          permsArray.forEach(perm => {
            permsObject[perm] = true;
          });

          permData[menuName] = permsObject;
        });

        setPermissions(permData);
      } else {
        console.warn('Failed to fetch permissions or no payload');
        setPermissions({});
      }
    } catch (error) {
      console.error('Error fetching permissions:', error);
      setPermissions({});
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchPermissions();
  }, []);






  const AgencyStaffLogout = async (navigation, confirmLogout) => {
    try {
      const staffId = await AsyncStorage.getItem('staff_id');

      if (!staffId) {
        ToastAndroid.show('No staff ID found', ToastAndroid.SHORT);
        return;
      }

      const response = await fetch(ENDPOINTS.Staff_Agency_Logout, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staff_id: staffId }),
      });

      const result = await response.json();

      if (result.code === 200) {
        const staffStatus = result?.payload?.[0]?.staff_status;

        if (staffStatus === 'Deactive') {

          confirmLogout(); // Trigger logout
        } else {

        }
      } else {
        ToastAndroid.show(result.message || 'Failed to logout staff', ToastAndroid.SHORT);
      }
    } catch (error) {
      console.log('Logout error:', error.message);
      ToastAndroid.show('Error logging  out out staff', ToastAndroid.SHORT);
    }
  };


  useFocusEffect(
    React.useCallback(() => {
      AgencyStaffLogout(navigation, confirmLogout);
    }, [])
  );


  const confirmLogout = async () => {
    await AsyncStorage.removeItem('id'); // User data clear karega
    await AsyncStorage.removeItem('selected_agency'); // User data clear karega
    navigation.reset({
      index: 0,
      routes: [{ name: 'LoginScreen' }], // LoginScreen par redirect karega
    });

  };


  useFocusEffect(
    React.useCallback(() => {
      let usertype = null;

      const fetchUsertype = async () => {
        usertype = await AsyncStorage.getItem('user_type');
        const agency = await AsyncStorage.getItem('selected_agency');
        setUsertype(usertype);
        // setIsAgencyMode(!!agency);
      };

      fetchUsertype();
    }, []),
  );

  const [isDropdownVisible, setIsDropdownVisible] = useState(false); // Track dropdown visibility
  const [selectedType, setSelectedType] = useState(staff_type || 'normal'); // Store selected type

  const [SelectedId, setSelectedId] = useState(
    selectedType === 'Admin' ? 'main' : 'normal',
  );


  const [dropdownData] = useState(
    [
      { label: 'Field Staff', value: 'normal' },
      { label: 'Admin Staff', value: 'main' },
    ]); // Static data for dropdown

  const filteredDropdownData = userType === 'SubAdmin'
    ? dropdownData.filter(item => item.value === 'normal')
    : dropdownData;

  const toggleDropdown = () => {
    if (userType !== 'SubAdmin') {
      setIsDropdownVisible(!isDropdownVisible);
    }
  };

  const handleSelect = staff => {
    const { staff_id, staff_name } = staff;
    setSelectedType(staff_name); setUsertype
    setSelectedId(staff_id);
    setIsDropdownVisible(false); // Close the dropdown after selection
  };

  const [myDeviceId, setMyDeviceId] = useState(null);


  // Error states for each field
  const [staffNameError, setStaffNameError] = useState('');
  const [staffMobileError, setStaffMobileError] = useState('');
  const [SubmitError, setSubmitError] = useState('');
  const [EmailError, setEmailError] = useState('');
  const [staffPasswordError, setStaffPasswordError] = useState('');
  const [aadharFrontError, setAadharFrontError] = useState('');
  const [aadharBackError, setAadharBackError] = useState('');
  const [panCardError, setPanCardError] = useState('');

  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [imageSelectModal, setImageSelectModal] = useState(false);

  const [currentImageType, setCurrentImageType] = useState(null);


  // Open image selection modal
  const openImageSelectModal = (imageType) => {
    setCurrentImageType(imageType);
    setImageSelectModal(true);
  };

  const closeImageSelectModal = () => {
    setImageSelectModal(false);
    setCurrentImageType(null);
  };



  useEffect(() => {
    // Fetch the unique device ID
    DeviceInfo.getUniqueId()
      .then(uniqueId => {
        setMyDeviceId(uniqueId);

      })
      .catch(error => {
        console.error('Error fetching device ID:', error);
      });
  }, []);


  const openGallery = async () => {
    try {
      const image = await ImagePicker.openPicker({
        cropping: true,
        width: 300,
        height: 300,
        compressImageMaxWidth: 500,
        compressImageMaxHeight: 500,
        compressImageQuality: 0.7,
      });

      if (image && image.path) {
        // Read the image file as base64 using RNFS
        const base64Data = await RNFS.readFile(image.path, 'base64');
        const mimeType = image.mime; // image mime type (e.g., image/jpeg)
        const base64Image = `data:${mimeType};base64,${base64Data}`;

        // Set the image based on the current image type
        switch (currentImageType) {
          case 'aadharFront':
            setAadharFront(base64Image);
            setIsAadharFrontUpdated(true);
            break;
          case 'aadharBack':
            setAadharBack(base64Image);
            setIsAadharBackUpdated(true);
            break;
          case 'panCard':
            setPanCard(base64Image);
            setIsPanCardUpdated(true);
            break;
          case 'draCertificate':
            setDraCertificate(base64Image);
            setIsDraCertificateUpdated(true);
            break;
          default:
            break;
        }
      } else {
        console.log('Image not selected or invalid');
      }
    } catch (error) {
      console.log('Error picking image from gallery:', error);
    }
    closeImageSelectModal();
  };





  // Camera permission mangne ka function
  const requestCameraPermission = async () => {
    if (Platform.OS !== 'android') return true;

    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'This app needs access to your camera to take photos',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn('Camera permission error:', err);
      return false;
    }
  };

  // Camera se image lene ka function
  const openCamera = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      ToastAndroid.show('Camera permission denied', ToastAndroid.SHORT);
      return;
    }

    try {
      const image = await ImagePicker.openCamera({
        cropping: true,
        width: 300,
        height: 300,
        compressImageMaxWidth: 500,
        compressImageMaxHeight: 500,
        compressImageQuality: 0.7,
      });

      if (image && image.path) {
        // Read the image file as base64 using RNFS
        const base64Data = await RNFS.readFile(image.path, 'base64');
        const mimeType = image.mime;
        const base64Image = `data:${mimeType};base64,${base64Data}`;

        // Set the image based on the current image type
        switch (currentImageType) {
          case 'aadharFront':
            setAadharFront(base64Image);
            setIsAadharFrontUpdated(true);
            break;
          case 'aadharBack':
            setAadharBack(base64Image);
            setIsAadharBackUpdated(true);
            break;
          case 'panCard':
            setPanCard(base64Image);
            setIsPanCardUpdated(true);
            break;
          case 'draCertificate':
            setDraCertificate(base64Image);
            setIsDraCertificateUpdated(true);
            break;
          default:
            break;
        }
      } else {
        console.log('Image not selected or invalid');
      }
    } catch (error) {
      console.log('Error picking image from camera:', error);
      ToastAndroid.show('Error taking photo', ToastAndroid.SHORT);
    }
    closeImageSelectModal();
  };
  // // Update image handlers to set the updated flags
  // const handleAadharFront = () => {
  //   setIsAadharFrontUpdated(true);
  //   openGallery(setAadharFront);
  // };

  // const handleAadharBack = () => {
  //   setIsAadharBackUpdated(true);
  //   openGallery(setAadharBack);
  // };

  // const handlePanCard = () => {
  //   setIsPanCardUpdated(true);
  //   openGallery(setPanCard);
  // };

  // const handleDRA = () => {
  //   setIsDraCertificateUpdated(true);
  //   openGallery(setDraCertificate);
  // };





  const handleSubmit = async (isAdmin) => {


    // Reset all error states before validation
    setStaffNameError('');
    setStaffMobileError('');
    setStaffPasswordError('');
    setAadharFrontError('');
    setAadharBackError('');
    setPanCardError('');

    // Validation for required fields
    let valid = true;

    if (!staffName) {
      setStaffNameError('Staff Name Is Required');
      valid = false;
    }

    if (!staffMobile) {
      setStaffMobileError('Staff Mobile Number Is Required');
      valid = false;
    }

    if (!staffPassword) {
      setStaffPasswordError('Staff Password Is Required');
      valid = false;
    }
    if (!aadharFront) {
      setAadharFrontError('Aadhar Front Is Required');
      valid = false;
    }
    if (!aadharBack) {
      setAadharBackError('Aadhar Back Is Required');
      valid = false;
    }
    if (!panCard) {
      setPanCardError('Pan Card Is Required');
      valid = false;
    }

    if (valid) {
      // 🔽 Get rent_agency_id (even if it's 0)
      const storedAgencyId = await AsyncStorage.getItem('rent_agency_id');
      const rentAgencyId = storedAgencyId !== null ? parseInt(storedAgencyId, 10) : null;

      // Use existing image values if new ones are not selected

      const finalAadharFront = isAadharFrontUpdated ? aadharFront : null;
      const finalAadharBack = isAadharBackUpdated ? aadharBack : null;
      const finalPanCard = isPanCardUpdated ? panCard : null;
      const finalDraCertificate = isDraCertificateUpdated ? draCertificate : null;

      // Console log all four images to debug
      console.log('Aadhar Front:', finalAadharFront);
      console.log('Aadhar Back:', finalAadharBack);



      try {
        setStaffLoading(true);
        const staffData = {
          staff_name: staffName,
          staff_email: staffEmail,
          staff_mobile: staffMobile,
          staff_password: staffPassword,
          staff_address: staffAddress,
          device_id: myDeviceId,
          staff_type: SelectedId,
          schedule_type: scheduleType,
          rent_agency_id: rentAgencyId,
          team_name: teamName,
          alternate_number: alternateNumber,
          bank_name: bankName,
          bank_holder_name: bankHolderName,
          account_no: accountNo,
          ifsc_code: ifscCode,
          aadhar_front: finalAadharFront,
          aadhaar_back: finalAadharBack,
          pan_card: finalPanCard,
          dra_certificate: finalDraCertificate
        };

        // Check if it's an update (i.e., staff_id exists)
        if (staff_id) {
          // If it's an update, include the staff_id in the data
          staffData.staff_id = staff_id;

          const response = await fetch(ENDPOINTS.Update_Staff, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(staffData),
          });

          if (!response.ok) {
            throw new Error('Failed to connect to the server');
          }

          const data = await response.json();


          if (data.code === 200) {
            ToastAndroid.show('Staff Updated Successfully', ToastAndroid.SHORT);
            if (isAdmin) {
              navigation.replace('PermissionScreen', {
                staff_id: data.payload.staff_id,
                staff_name: data.payload.staff_name
              });
            } else {
              navigation.goBack();
            }
          } else {
            console.log('Update failed:', data.message);
          }
        } else {
          // If it's an add operation (no staff_id), use the Add API
          const response = await fetch(ENDPOINTS.Add_Staff, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(staffData),
          });

          if (!response.ok) {
            throw new Error('Failed to connect to the server');
          }

          const data = await response.json();


          if (data.code === 200) {
            ToastAndroid.show('Staff Added Successfully', ToastAndroid.SHORT);
            setPermissionId(data.payload.staff_id);
            if (isAdmin) {
              navigation.replace('PermissionScreen', {
                staff_id: data.payload.staff_id,
                staff_name: data.payload.staff_name
              });
            } else {
              navigation.goBack();
            }
          } else {
            console.log('Add failed:', data.message);
            // Check if the error is related to mobile number already existing
            if (data.message === 'Mobile number already exists') {
              setStaffMobileError('Mobile number already exists'); // Set the error message to state
              // setSubmitError('');
            } else if (data.message === 'Email address already exists') {
              setEmailError('Email address already exists');
            } else if (
              data.message ===
              'Mobile number already exists, Email address already exists'
            ) {
              setSubmitError(
                'Mobile number already exists, Email address already exists',
              );
            }
          }
        }
      } catch (error) {
        console.error('Error:', error.message);
      } finally {
        setStaffLoading(false);
      }
    }
  };



  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);
  return (
    <View style={{ flex: 1, backgroundColor: '#f7f7f7' }}>
      {/* Header */}
      <View
        style={{
          backgroundColor: colors.Brown,
          paddingVertical: 15,
          paddingHorizontal: 20,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <TouchableOpacity
          style={{
            width: '15%',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'absolute',
            left: 6,
            top: 5,

            height: 50,

          }}
          onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" color="white" size={26} />
        </TouchableOpacity>

        <Text
          style={{
            color: 'white',
            fontSize: 20,
            fontWeight: 'bold',
            fontFamily: 'Inter-Bold',
          }}>
          {staff_id ? 'Update Staff' : 'Add Staff'}
        </Text>
      </View>

      {/* Form Section */}
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: keyboardVisible ? 340 : 30 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ padding: 20 }}>

          {/* Other Details Section */}
          <Text
            style={{
              fontSize: 16,
              fontWeight: 'bold',
              marginBottom: 10,
              fontFamily: 'Inter-Medium',
              color: 'black',
              marginTop: 15,
            }}>
            STAFF DETAILS:
          </Text>

          <View style={{ borderWidth: 1, borderColor: '#ccc', marginBottom: 5 }} />
          {/* Staff Name */}
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              marginBottom: 5,
              fontFamily: 'Inter-Medium',
              color: 'black',
            }}>
            Name <Text style={{ color: 'red', fontFamily: 'Inter-Bold', }}>*</Text>
          </Text>
          <TextInput
            value={staffName}
            onChangeText={setStaffName}
            placeholder="Enter Name"
            placeholderTextColor="grey"
            style={{
              backgroundColor: '#fff',
              borderRadius: 8,
              padding: 12,
              marginBottom: 10,
              borderWidth: 1,
              borderColor: staffNameError ? 'red' : '#ddd',
              fontSize: 14,
              color: 'black',
            }}
          />
          {staffNameError && (
            <Text
              style={{
                color: 'red',
                fontSize: 12,
                marginBottom: 10,
                fontFamily: 'inter-Regular',
              }}>
              {staffNameError}
            </Text>
          )}

          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              marginBottom: 5,
              fontFamily: 'Inter-Medium',
              color: 'black',
            }}>
            Team Name
          </Text>
          <TextInput
            value={teamName}
            onChangeText={setTeamName}
            placeholder="Enter Team Name"
            placeholderTextColor="grey"
            style={{
              backgroundColor: '#fff',
              borderRadius: 8,
              padding: 12,
              marginBottom: 10,
              borderWidth: 1,
              borderColor: '#ddd',
              fontSize: 14,
              color: 'black',
            }}
          />

          {/* Staff Email */}
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              marginBottom: 5,
              fontFamily: 'Inter-Medium',
              color: 'black',
            }}>
            Email
          </Text>
          <TextInput
            value={staffEmail}
            onChangeText={setStaffEmail}
            placeholder="Enter Email"
            placeholderTextColor="grey"
            style={{
              backgroundColor: '#fff',
              borderRadius: 8,
              padding: 12,
              marginBottom: 15,
              borderWidth: 1,
              borderColor: EmailError ? 'red' : '#ddd',
              fontSize: 14,
              color: 'black',
            }}
          />
          {EmailError && (
            <Text
              style={{
                color: 'red',
                fontSize: 12,
                marginBottom: 10,
                fontFamily: 'Inter-Regular',
              }}>
              {EmailError}
            </Text>
          )}

          {/* Staff Mobile */}
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              marginBottom: 5,
              fontFamily: 'Inter-Medium',
              color: 'black',
            }}>
            Mobile Number <Text style={{ color: 'red', fontFamily: 'Inter-Bold', }}>*</Text>
          </Text>
          <TextInput
            value={staffMobile}
            onChangeText={setStaffMobile}
            placeholder="Enter  Mobile Number"
            keyboardType="phone-pad"
            maxLength={10}
            placeholderTextColor="grey"
            style={{
              backgroundColor: '#fff',
              borderRadius: 8,
              padding: 12,
              marginBottom: 10,
              borderWidth: 1,
              borderColor: staffMobileError ? 'red' : '#ddd',
              fontSize: 14,
              color: 'black',
            }}
          />
          {staffMobileError && (
            <Text
              style={{
                color: 'red',
                fontSize: 12,
                marginBottom: 10,
                fontFamily: 'Inter-Regular',
              }}>
              {staffMobileError}
            </Text>
          )}

          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              marginBottom: 5,
              fontFamily: 'Inter-Medium',
              color: 'black',
            }}>
            Alternate Number
          </Text>
          <TextInput
            value={alternateNumber}
            onChangeText={setAlternateNumber}
            placeholder="Enter  Alternate Number"
            keyboardType="phone-pad"
            maxLength={10}
            placeholderTextColor="grey"
            style={{
              backgroundColor: '#fff',
              borderRadius: 8,
              padding: 12,
              marginBottom: 10,
              borderWidth: 1,
              borderColor: '#ddd',
              fontSize: 14,
              color: 'black',
            }}
          />
          {/* Staff Password */}
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              marginBottom: 5,
              fontFamily: 'Inter-Medium',
              color: 'black',
            }}>
            Password <Text style={{ color: 'red', fontFamily: 'Inter-Bold', }}>*</Text>
          </Text>
          <View
            style={{
              position: 'relative',
              backgroundColor: '#fff',
              borderRadius: 8,
              padding: 3,
              borderColor: staffPasswordError ? 'red' : '#ddd',
              marginBottom: 10,
              borderWidth: 1,
            }}>
            <TextInput
              style={{
                backgroundColor: '#fff',
                fontSize: 14,
                borderRadius: 8,
                color: 'black',

                paddingRight: 30, // Adds padding to the right so the icon doesn't overlap the text
              }}
              placeholder="Enter  Password"
              placeholderTextColor="grey"
              secureTextEntry={!showPassword}
              value={staffPassword}
              onChangeText={setStaffPassword}
            />

            {/* Eye Icon for Showing/Hiding Password */}
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: 12,
                top: '50%',
                transform: [{ translateY: -10 }],
              }}>
              <Ionicons
                name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                size={20}
                color="gray"
              />
            </TouchableOpacity>
          </View>

          {staffPasswordError && (
            <Text
              style={{
                color: 'red',
                fontSize: 12,
                marginBottom: 10,
                fontFamily: 'Inter-Regular',
              }}>
              {staffPasswordError}
            </Text>
          )}

          {/* Staff Address */}
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              marginBottom: 5,
              fontFamily: 'Inter-Medium',
              color: 'black',
            }}>
            Address
          </Text>
          <TextInput
            value={staffAddress}
            onChangeText={setStaffAddress}
            placeholder="Enter  Address"
            placeholderTextColor="grey"
            multiline={true}
            numberOfLines={4}
            style={{
              backgroundColor: '#fff',
              borderRadius: 8,
              padding: 12,
              marginBottom: 15,
              borderWidth: 1,
              borderColor: '#ddd',
              fontSize: 14,
              color: 'black',
              textAlignVertical: 'top',
            }}
          />

          {/* Staff Type */}
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              marginBottom: 5,
              fontFamily: 'Inter-Medium',
              color: 'black',
            }}>
            Type
          </Text>

          {/* Type Dropdown */}
          <View style={{}}>
            <View style={{ position: 'relative' }}>
              <TouchableOpacity
                style={{
                  backgroundColor: 'white',
                  padding: 12,
                  borderRadius: 8,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderColor: '#ddd',
                  borderWidth: 1,
                }}
                onPress={toggleDropdown}>
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: 'Inter-Regular',
                    color: selectedType ? 'black' : '#777',
                  }}>
                  {selectedType === 'normal' ||
                    selectedType === 'Field Staff' ||
                    selectedType === 'Field' ? (
                    <Text>Field Staff</Text>
                  ) : selectedType === 'Admin' ||
                    selectedType === 'Admin Staff' ||
                    selectedType === 'main' ? (
                    <Text>Admin Staff</Text>
                  ) : (
                    <Text>Select Type</Text>
                  )}
                </Text>
                {userType !== 'SubAdmin' && (
                  <Ionicons
                    name={isDropdownVisible ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color="black"
                  />
                )}
              </TouchableOpacity>

              {/* Dropdown list visibility */}
              {isDropdownVisible && (
                <View
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    backgroundColor: 'white',
                    borderRadius: 8,
                    borderColor: '#ddd',
                    borderWidth: 1,
                    zIndex: 1,
                    marginTop: 2,
                  }}>
                  <FlatList
                    data={filteredDropdownData}
                    keyboardShouldPersistTaps="handled"
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={{
                          padding: 12,
                          borderBottomColor: '#ddd',
                          borderBottomWidth: 1,
                        }}
                        onPress={() =>
                          handleSelect({
                            staff_id: item.value,
                            staff_name: item.label,
                          })
                        }>
                        <Text
                          style={{
                            fontSize: 16,
                            fontFamily: 'Inter-Regular',
                            color: 'black',
                          }}>
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    )}
                    keyExtractor={item => item.value}
                  />
                </View>
              )}
            </View>
          </View>
          {/* Schedule Type - Radio Buttons */}
          {!staff_id && (

            <>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: 'bold',
                  marginBottom: 5,
                  fontFamily: 'Inter-Medium',
                  color: 'black',
                  marginTop: 5,
                }}>
                Schedule Type
              </Text>

              <View
                style={{
                  flexDirection: 'row',
                  marginBottom: 15,
                  marginTop: 5,
                  width: '50%',
                  justifyContent: 'space-between',
                }}>
                {/* Radio Button for 1 Day */}
                <TouchableOpacity
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginRight: 20,
                  }}
                  onPress={() => setScheduleType('1 day')}>
                  <View
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 50,
                      borderWidth: 2,
                      borderColor: '#ddd',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}>
                    {scheduleType === '1 day' && (
                      <View
                        style={{
                          width: 15,
                          height: 15,
                          borderRadius: 50,
                          backgroundColor: colors.Brown,
                        }}></View>
                    )}
                  </View>
                  <Text
                    style={{
                      marginLeft: 10,
                      fontSize: 15,
                      fontFamily: 'Inter-Regular',
                      color: 'black',
                    }}>
                    1 Day
                  </Text>
                </TouchableOpacity>

                {/* Radio Button for 1 Month */}

                {(
                  userType === 'SuperAdmin' ||
                  (userType === 'SubAdmin' && permissions?.staff_schedule?.insert) || (userType === 'main' && permissions?.staff_schedule?.insert)
                ) && (
                    <TouchableOpacity
                      style={{ flexDirection: 'row', alignItems: 'center' }}
                      onPress={() => setScheduleType('1 month')}>
                      <View
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 50,
                          borderWidth: 2,
                          borderColor: '#ddd',
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                        {scheduleType === '1 month' && (
                          <View
                            style={{
                              width: 15,
                              height: 15,
                              borderRadius: 50,
                              backgroundColor: colors.Brown,
                            }}></View>
                        )}
                      </View>
                      <Text
                        style={{
                          marginLeft: 10,
                          fontSize: 15,
                          fontFamily: 'Inter-Regular',
                          color: 'black',
                        }}>
                        1 Month
                      </Text>
                    </TouchableOpacity>
                  )}
              </View>
            </>
          )}





          {/* Bank Details Section */}
          <Text
            style={{
              fontSize: 16,
              fontWeight: 'bold',
              marginBottom: 10,
              fontFamily: 'Inter-Medium',
              color: 'black',
              marginTop: 15,
            }}>
            BANK DETAILS:
          </Text>

          <View style={{ borderWidth: 1, borderColor: '#ccc', marginBottom: 5 }} />

          {/* Bank Name */}
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              marginBottom: 5,
              fontFamily: 'Inter-Medium',
              color: 'black',
            }}>
            Bank Name
          </Text>
          <TextInput
            value={bankName}
            onChangeText={setBankName}
            placeholder="Enter Bank Name"
            placeholderTextColor="grey"
            style={{
              backgroundColor: '#fff',
              borderRadius: 8,
              padding: 12,
              marginBottom: 15,
              borderWidth: 1,
              borderColor: '#ddd',
              fontSize: 14,
              color: 'black',
            }}
          />

          {/* Bank Holder Name */}
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              marginBottom: 5,
              fontFamily: 'Inter-Medium',
              color: 'black',
            }}>
            Bank Holder Name
          </Text>
          <TextInput
            value={bankHolderName}
            onChangeText={setBankHolderName}
            placeholder="Enter Bank Holder Name"
            placeholderTextColor="grey"
            style={{
              backgroundColor: '#fff',
              borderRadius: 8,
              padding: 12,
              marginBottom: 15,
              borderWidth: 1,
              borderColor: '#ddd',
              fontSize: 14,
              color: 'black',
            }}
          />

          {/* Account No */}
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              marginBottom: 5,
              fontFamily: 'Inter-Medium',
              color: 'black',
            }}>
            Account No
          </Text>
          <TextInput
            value={accountNo}
            onChangeText={setAccountNo}
            placeholder="Enter Account No"
            placeholderTextColor="grey"
            keyboardType="numeric"
            style={{
              backgroundColor: '#fff',
              borderRadius: 8,
              padding: 12,
              marginBottom: 15,
              borderWidth: 1,
              borderColor: '#ddd',
              fontSize: 14,
              color: 'black',
            }}
          />

          {/* IFSC Code */}
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              marginBottom: 5,
              fontFamily: 'Inter-Medium',
              color: 'black',
            }}>
            IFSC Code
          </Text>
          <TextInput
            value={ifscCode}
            onChangeText={setIfscCode}
            placeholder="Enter IFSC Code"
            placeholderTextColor="grey"
            style={{
              backgroundColor: '#fff',
              borderRadius: 8,
              padding: 12,
              marginBottom: 15,
              borderWidth: 1,
              borderColor: '#ddd',
              fontSize: 14,
              color: 'black',
            }}
          />

          {/* Other Details Section */}
          <Text
            style={{
              fontSize: 16,
              fontWeight: 'bold',
              marginBottom: 10,
              fontFamily: 'Inter-Medium',
              color: 'black',
              marginTop: 15,
            }}>
            OTHER DETAILS:
          </Text>

          <View style={{ borderWidth: 1, borderColor: '#ccc', marginBottom: 5 }} />

          {/* Aadhar Front */}
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              marginBottom: 5,
              fontFamily: 'Inter-Medium',
              color: 'black',
            }}>
            Aadhar Front <Text style={{ color: 'red', fontFamily: 'Inter-Bold' }}>*</Text>
          </Text>
          <View style={{
            flexDirection: 'row',


            width: '100%'
          }}>
            <TouchableOpacity
              style={{
                backgroundColor: '#fff',
                borderRadius: 8,
                padding: 12,
                marginBottom: 8,
                borderWidth: 1,
                borderColor: aadharFrontError ? 'red' : '#ddd',
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                width: aadharFront ? '85%' : '100%',

              }}
              onPress={() => {


                openImageSelectModal('aadharFront');
              }}>
              <Text
                style={{
                  color: aadharFront ? 'black' : 'grey',
                  fontSize: 14,
                }}>
                {aadharFront ? 'File Selected' : 'No file chosen'}
              </Text>
              <Ionicons name="document-attach-outline" size={20} color="black" />
            </TouchableOpacity>

            {aadharFront && (
              <TouchableOpacity
                style={{ width: '15%', padding: 10, }}
                onPress={() => {
                  setCurrentPreviewImage(aadharFront);
                  setCurrentImageTitle('Aadhar Front');
                  setPreviewModalVisible(true);
                }}>
                <Ionicons name="eye-outline" size={24} color={colors.Brown} />
              </TouchableOpacity>
            )}
          </View>
          {aadharFrontError && (
            <Text
              style={{
                color: 'red',
                fontSize: 12,
                marginBottom: 10,
                fontFamily: 'inter-Regular',
              }}>
              {aadharFrontError}
            </Text>
          )}

          {/* Aadhar Back */}
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              marginBottom: 5,
              fontFamily: 'Inter-Medium',
              color: 'black',
            }}>
            Aadhar Back <Text style={{ color: 'red', fontFamily: 'Inter-Bold' }}>*</Text>
          </Text>

          <View style={{
            flexDirection: 'row',


            width: '100%'
          }}>
            <TouchableOpacity
              style={{
                backgroundColor: '#fff',
                borderRadius: 8,
                padding: 12,
                marginBottom: 15,
                borderWidth: 1,
                borderColor: aadharBackError ? 'red' : '#ddd',
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                width: aadharBack ? '85%' : '100%',
              }}
              onPress={() => {

                openImageSelectModal('aadharBack');

              }
              }>
              <Text
                style={{
                  color: aadharBack ? 'black' : 'grey',
                  fontSize: 14,
                }}>
                {aadharBack ? 'File Selected' : 'No file chosen'}
              </Text>
              <Ionicons name="document-attach-outline" size={20} color="black" />
            </TouchableOpacity>


            {aadharBack && (
              <TouchableOpacity
                style={{ width: '15%', padding: 10, }}
                onPress={() => {
                  setCurrentPreviewImage(aadharBack);
                  setCurrentImageTitle('Aadhar Back');
                  setPreviewModalVisible(true);
                }}>
                <Ionicons name="eye-outline" size={24} color={colors.Brown} />
              </TouchableOpacity>
            )}
          </View>

          {aadharBackError && (
            <Text
              style={{
                color: 'red',
                fontSize: 12,
                marginBottom: 10,
                fontFamily: 'inter-Regular',
              }}>
              {aadharBackError}
            </Text>
          )}

          {/* Pan Card */}
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              marginBottom: 5,
              fontFamily: 'Inter-Medium',
              color: 'black',
            }}>
            Pan Card <Text style={{ color: 'red', fontFamily: 'Inter-Bold' }}>*</Text>
          </Text>

          <View style={{
            flexDirection: 'row',


            width: '100%'
          }}>
            <TouchableOpacity
              style={{
                backgroundColor: '#fff',
                borderRadius: 8,
                padding: 12,
                marginBottom: 15,
                borderWidth: 1,
                borderColor: panCardError ? 'red' : '#ddd',
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                width: panCard ? '85%' : '100%',
              }}
              onPress={() => {

                openImageSelectModal('panCard');


              }
              }>
              <Text
                style={{
                  color: panCard ? 'black' : 'grey',
                  fontSize: 14,
                }}>
                {panCard ? 'File Selected' : 'No file chosen'}
              </Text>
              <Ionicons name="document-attach-outline" size={20} color="black" />
            </TouchableOpacity>

            {panCard && (
              <TouchableOpacity
                style={{ width: '15%', padding: 10, }}
                onPress={() => {
                  setCurrentPreviewImage(panCard);
                  setCurrentImageTitle('Pan Card');
                  setPreviewModalVisible(true);
                }}>
                <Ionicons name="eye-outline" size={24} color={colors.Brown} />
              </TouchableOpacity>
            )}
          </View>

          {panCardError && (
            <Text
              style={{
                color: 'red',
                fontSize: 12,
                marginBottom: 10,
                fontFamily: 'inter-Regular',
              }}>
              {panCardError}
            </Text>
          )}

          {/* DRA Certificate */}
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              marginBottom: 5,
              fontFamily: 'Inter-Medium',
              color: 'black',
            }}>
            DRA Certificate
          </Text>

          <View style={{
            flexDirection: 'row',


            width: '100%'
          }}>
            <TouchableOpacity
              style={{
                backgroundColor: '#fff',
                borderRadius: 8,
                padding: 12,
                marginBottom: 15,
                borderWidth: 1,
                borderColor: '#ddd',
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                width: draCertificate ? '85%' : '100%',
              }}
              onPress={() => {

                openImageSelectModal('draCertificate');

              }
              }>
              <Text
                style={{
                  color: draCertificate ? 'black' : 'grey',
                  fontSize: 14,
                }}>
                {draCertificate ? 'File Selected' : 'No file chosen'}
              </Text>
              <Ionicons name="document-attach-outline" size={20} color="black" />
            </TouchableOpacity>

            {draCertificate && (
              <TouchableOpacity
                style={{ width: '15%', padding: 10, }}
                onPress={() => {
                  setCurrentPreviewImage(draCertificate);
                  setCurrentImageTitle('DRA Certhificate');
                  setPreviewModalVisible(true);
                }}>
                <Ionicons name="eye-outline" size={24} color={colors.Brown} />
              </TouchableOpacity>
            )}
          </View>


        </View>


        {/* Submit Button */}
        <View style={{ flex: 1, justifyContent: 'flex-start' }}>
          {StaffLoading ? (
            <View>
              <ActivityIndicator size="small" color={'#3b82f6'} />
            </View>
          ) : (
            <View style={{ gap: 8 }}>
              {/* {staff_id && (
                <TouchableOpacity
                  style={{
                    backgroundColor: colors.Brown,
                    padding: 15,
                    borderRadius: 8,
                    alignItems: 'center',
                    marginHorizontal: 20,

                  }}
                  onPress={handleSubmit}>
                  <Text
                    style={{
                      color: '#fff',
                      fontSize: 16,
                      fontFamily: 'Inter-Medium',
                    }}>
                    Update Permission
                  </Text>
                </TouchableOpacity>
              )} */}
              <TouchableOpacity
                style={{
                  backgroundColor: colors.Brown,
                  padding: 15,
                  borderRadius: 8,
                  alignItems: 'center',
                  marginHorizontal: 20,
                }}
                onPress={() => {
                  const isAdmin = SelectedId === 'main';
                  handleSubmit(isAdmin); // It handles both goBack and replace
                }}
              >
                <Text
                  style={{
                    color: '#fff',
                    fontSize: 16,
                    fontFamily: 'Inter-Medium',
                  }}>
                  {selectedType === 'Admin' ||
                    selectedType === 'Admin Staff' ||
                    selectedType === 'main'
                    ? 'Next'
                    : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
          <View style={{ justifyContent: 'center', alignItems: 'center' }}>
            {SubmitError && (
              <Text
                style={{
                  color: 'red',
                  fontSize: 13,
                  marginTop: 10,
                  fontFamily: 'Inter-Regular',
                }}>
                {SubmitError}
              </Text>
            )}
          </View>
        </View>
      </ScrollView >

      <Modal
        animationType="fade"
        transparent={true}
        visible={imageSelectModal}
        onRequestClose={closeImageSelectModal}>
        <TouchableOpacity
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
          }}
          activeOpacity={1}
          onPress={closeImageSelectModal}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              width: '80%',
              paddingVertical: 5,
            }}>
            <TouchableOpacity
              onPress={closeImageSelectModal}
              style={{
                marginRight: 1,
                backgroundColor: 'white',
                borderRadius: 50,
              }}>
              <Entypo name="cross" size={25} color="black" />
            </TouchableOpacity>
          </View>
          <View
            style={{
              backgroundColor: 'white',
              padding: 20,
              borderRadius: 10,
              width: '80%',
              alignItems: 'center',
            }}
            onStartShouldSetResponder={() => true}
            onTouchEnd={e => e.stopPropagation()}>


            <Text
              style={{
                fontSize: 14,
                marginBottom: 20,
                textAlign: 'center',
                color: 'black',
                fontFamily: 'Inter-Medium',
              }}>
              How would you like to upload your photo?
            </Text>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                width: '100%',
              }}>
              <TouchableOpacity
                style={{
                  backgroundColor: 'white',
                  borderWidth: 1, borderColor: colors.Brown,
                  padding: 10,
                  borderRadius: 5,
                  width: '45%',
                  justifyContent: 'center',
                  alignItems: 'center',
                  flexDirection: 'row', gap: 10,
                  // 🌟 Shadow for iOS
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.2,
                  shadowRadius: 3,

                  // 🌟 Elevation for Android
                  elevation: 4,
                }}
                onPress={() => {
                  closeImageSelectModal();
                  openCamera();
                }}>
                <MaterialIcons name="photo-camera" size={20} color="black" />
                <Text
                  style={{
                    color: 'black',
                    fontWeight: 'bold',
                    fontFamily: 'Inter-Regular',
                  }}>
                  Camera
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  backgroundColor: 'white',
                  borderWidth: 1, borderColor: colors.Brown,
                  padding: 10,
                  borderRadius: 5,
                  width: '45%',
                  justifyContent: 'center',
                  alignItems: 'center',
                  flexDirection: 'row', gap: 10,

                  // 🌟 Shadow for iOS
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.2,
                  shadowRadius: 3,

                  // 🌟 Elevation for Android
                  elevation: 4,
                }}
                onPress={() => {
                  closeImageSelectModal();
                  openGallery();
                }}>
                <MaterialIcons name="photo-library" size={20} color="black" />
                <Text
                  style={{
                    color: 'black',
                    fontWeight: 'bold',
                    fontFamily: 'Inter-Regular',
                  }}>
                  Gallery
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Image Preview Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={previewModalVisible}
        onRequestClose={() => setPreviewModalVisible(false)}>
        <View style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: 'rgba(0, 0, 0, 0.8)'
        }}>
          <View style={{
            backgroundColor: 'white',
            padding: 20,
            borderRadius: 10,
            width: '90%',
            alignItems: 'center'
          }}>
            <Text style={{
              fontSize: 18,
              fontWeight: 'bold',
              marginBottom: 15,
              color: 'black'
            }}>
              {currentImageTitle}
            </Text>

            <Image
              source={getImageSource(currentPreviewImage, User)}
              style={{
                width: '100%',
                height: 300,
                resizeMode: 'contain',
                marginBottom: 15
              }}
            />


            <TouchableOpacity
              style={{
                backgroundColor: colors.Brown,
                padding: 10,
                borderRadius: 5,
                width: '100%',
                alignItems: 'center'
              }}
              onPress={() => setPreviewModalVisible(false)}>
              <Text style={{ color: 'white', fontWeight: 'bold' }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View >
  );
};

export default AddStaffScreen;

const styles = StyleSheet.create({});
