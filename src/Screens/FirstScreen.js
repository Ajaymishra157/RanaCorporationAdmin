import { ActivityIndicator, BackHandler, FlatList, Image, Keyboard, Modal, PermissionsAndroid, Platform, StyleSheet, Text, TextInput, ToastAndroid, TouchableOpacity, View } from 'react-native'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import colors from '../CommonFiles/Colors';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Icon from 'react-native-vector-icons/FontAwesome';
import Entypo from 'react-native-vector-icons/Entypo';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Feather from 'react-native-vector-icons/Feather';
import Bottomtab from '../Component/Bottomtab';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ENDPOINTS } from '../CommonFiles/Constant';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import WelcomeShimmer from '../Component/WelcomeShimmer';
import DigitSizedShimmer from '../Component/DigitSizedShimmer';
import MCIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import RNExitApp from 'react-native-exit-app';
import { Dropdown } from 'react-native-element-dropdown';
import CustomSlider from '../CommonFiles/CustomSlider';
// import Geolocation from 'react-native-geolocation-service';

const FirstScreen = () => {
    const vehicle = require('../assets/images/vehicle.png');
    const Edit = require('../assets/images/edit.png');
    const logout = require('../assets/images/logout.png');
    const accountstatus = require('../assets/images/accountstatus.png');
    const remain = require('../assets/images/remain.png');
    const Other = require('../assets/images/other.png');
    const setting = require('../assets/images/setting.png');

    const [days, setDays] = useState('');
    const [VisibleType, setVisibleType] = useState('Reg No');
    const [scheduleType, setScheduleType] = useState('Reg No');
    const [searchQuery, setSearchQuery] = useState('');
    console.log("Search Query ye hai", searchQuery);
    const [isDropdownVisible, setIsDropdownVisible] = useState(false);
    const [SearchVehicle, setSearchVehicle] = useState([]);
    console.log("isme hai vehcile ka pura data", SearchVehicle);
    const navigation = useNavigation();

    const [selectedOption, setSelectedOption] = useState('List'); // for modal selection

    const [menuVisible, setMenuVisible] = useState(false);
    const [keyboardVisible, setKeyboardVisible] = useState(false);


    const [SelectedDropdownItem, setSelectedDropdownItem] = useState('List');
    const [selectedType, setSelectedType] = useState('All');

    const [searchPerformed, setSearchPerformed] = useState(false);
    const [totalCount, setTotalCount] = useState(0);
    const [remainingday, setRemainingday] = useState(0);
    const [loadedCount, setLoadedCount] = useState(0);

    const [searchResults, setSearchResults] = useState([]);
    const [isSearched, setIsSearched] = useState(false); // to show/hide result count view

    const [CloseAppModal, setCloseAppModal] = useState(false);
    const [progressPercent, setProgressPercent] = useState(0); // like 7, 14, etc.
    const [SyncStatus, setSyncStatus] = useState(null);
    const [StatusVisible, setStatusVisible] = useState(false);
    const [SearchLoading, setSearchLoading] = useState(false);
    const [text, setText] = useState('');
    const [Name, setName] = useState('');

    const [userType, setUsertype] = useState(null);


    const inputRef = useRef(null);
    const [wasInputFocused, setWasInputFocused] = useState(false);

    // Remember if the input was focused before navigating away
    const handleBlur = () => {
        setWasInputFocused(true);
    };

    const handleFocus = () => {
        setWasInputFocused(false); // It's now focused, so reset the "was focused before"
    };

    useFocusEffect(
        useCallback(() => {
            // When screen is focused
            if (wasInputFocused) {
                const timer = setTimeout(() => {
                    inputRef.current?.focus();
                }, 300);

                return () => clearTimeout(timer);
            }
        }, [wasInputFocused])
    );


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




    useFocusEffect(
        useCallback(() => {
            const backAction = () => {
                console.log("called");
                setCloseAppModal(true); // Show modal on back press
                return true; // Prevent default behavior
            };

            BackHandler.addEventListener("hardwareBackPress", backAction);

            return () =>
                BackHandler.removeEventListener("hardwareBackPress", backAction);
        }, [])
    );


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
                const days = result.days;
                setDays(days);
                setName(result.payload[0]?.staff_name);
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
            ToastAndroid.show('Error logging out staff', ToastAndroid.SHORT);
        }
    };

    const TotalCountApi = async () => {
        try {
            const storedAgencyId = await AsyncStorage.getItem('rent_agency_id');
            const staffId = await AsyncStorage.getItem('staff_id');


            const response = await fetch(ENDPOINTS.Vehicle_Count, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    rent_agency_id: storedAgencyId,
                    staff_id: staffId
                }),
            });

            const result = await response.json();

            if (result.code === 200) {

                setTotalCount(result.total_records_count);
                setRemainingday(result.days_left);
            } else {
                ToastAndroid.show(result.message || 'Failed to logout staff', ToastAndroid.SHORT);
            }
        } catch (error) {
            console.log('Logout error:', error.message);
            ToastAndroid.show('Error logging 2 out staff', ToastAndroid.SHORT);
        }
    };



    useFocusEffect(
        React.useCallback(() => {
            TotalCountApi();
        }, [])
    );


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


    const [SearchError, setSearchError] = useState('');
    const [typeError, settypeError] = useState('');

    const [dropdownData] = useState([

        { label: 'List Design', value: 'List' },

        { label: 'Grid Design', value: 'Grid' },
    ]);

    const [searchQuery2, setSearchQuery2] = useState('');
    const [listType, setListType] = useState('List');

    const [StateData] = useState([
        { label: 'All', value: 'All' },
        { label: 'Andhra Pradesh', value: 'AP' },
        { label: 'Arunachal Pradesh', value: 'AR' },
        { label: 'Assam', value: 'AS' },
        { label: 'Bihar', value: 'BR' },
        { label: 'Chhattisgarh', value: 'CG' },
        { label: 'Goa', value: 'GA' },
        { label: 'Gujarat', value: 'GJ' },
        { label: 'Haryana', value: 'HR' },
        { label: 'Himachal Pradesh', value: 'HP' },
        { label: 'Jharkhand', value: 'JH' },
        { label: 'Karnataka', value: 'KA' },
        { label: 'Kerala', value: 'KL' },
        { label: 'Madhya Pradesh', value: 'MP' },
        { label: 'Maharashtra', value: 'MH' },
        { label: 'Manipur', value: 'MN' },
        { label: 'Meghalaya', value: 'ML' },
        { label: 'Mizoram', value: 'MZ' },
        { label: 'Nagaland', value: 'NL' },
        { label: 'Odisha', value: 'OD' },
        { label: 'Punjab', value: 'PB' },
        { label: 'Rajasthan', value: 'RJ' },
        { label: 'Sikkim', value: 'SK' },
        { label: 'Tamil Nadu', value: 'TN' },
        { label: 'Telangana', value: 'TS' },
        { label: 'Tripura', value: 'TR' },
        { label: 'Uttar Pradesh', value: 'UP' },
        { label: 'Uttarakhand', value: 'UK' },
        { label: 'West Bengal', value: 'WB' },
    ]);


    const filteredStates = StateData.filter((item) =>
        item.label.toLowerCase().includes(searchQuery2.toLowerCase())
    );

    const closeExitModal = () => {
        setCloseAppModal(false);

    }
    const confirmExit = () => {
        RNExitApp.exitApp();
    };


    // const getLocationAndNavigate = async (item) => {
    //     console.log("This Api Called");
    //     try {
    //         if (Platform.OS === 'android') {
    //             const granted = await PermissionsAndroid.request(
    //                 PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
    //             );
    //             if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
    //                 Alert.alert('Permission Denied', 'Location permission is required');
    //                 return;
    //             }
    //         }

    //         Geolocation.getCurrentPosition(
    //             async (position) => {
    //                 const { latitude, longitude } = position.coords;

    //                 // Reverse Geocoding - Get location name/address from lat & long
    //                 try {
    //                     const response = await fetch(
    //                         `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=YOUR_GOOGLE_MAPS_API_KEY`
    //                     );
    //                     const data = await response.json();

    //                     let locationName = 'Unknown Location';
    //                     if (
    //                         data.status === 'OK' &&
    //                         data.results &&
    //                         data.results.length > 0
    //                     ) {
    //                         locationName = data.results[0].formatted_address;
    //                     }

    //                     // Navigate with data + location name
    //                     navigation.navigate('DetailScreen', {
    //                         vehicleData: item,
    //                         currentLat: latitude,
    //                         currentLong: longitude,
    //                         locationName: locationName,
    //                     });
    //                 } catch (geoError) {
    //                     console.error('Geocoding Error:', geoError);
    //                     Alert.alert('Geocoding Error', 'Could not fetch location name');
    //                 }
    //             },
    //             (error) => {
    //                 console.error('Location Error:', error.message);
    //                 Alert.alert('Location Error', error.message);
    //             },
    //             { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    //         );
    //     } catch (err) {
    //         console.error('Permission Error:', err);
    //     }
    // };

    const [ConfrimationModal, setConfrimationModal] = useState(false);
    const handleLogout = async () => {
        setConfrimationModal(true);

    };

    const closeconfirmodal = () => {
        setConfrimationModal(false); // Hide the modal
    };


    const formatIndianNumber = (number) => {
        return new Intl.NumberFormat('en-IN').format(number);
    };


    const [isStateVisible, setIsStateVisible] = useState(false);
    const [tempSelectedState, setTempSelectedState] = useState(null);
    const [SelectedState, setSelectedState] = useState('All');
    const [selectedStateOption, setSelectedStateOption] = useState('All');
    const [StateType, setStateType] = useState('All');


    const [fontSize, setFontSize] = useState(14);
    const [tempFontSize, setTempFontSize] = useState(fontSize);
    const [fontFamily, setFontFamily] = useState('Inter');
    const [textStyle, setTextStyle] = useState([]);
    const [tempFontFamily, setTempFontFamily] = useState(fontFamily);
    const [tempTextStyle, setTempTextStyle] = useState([...textStyle]);

    const STORAGE_KEYS = {
        FONT_SIZE: 'fontSize',
        FONT_FAMILY: 'fontFamily',
        TEXT_STYLE: 'textStyle',
    };

    const fontFamilies = [
        { label: 'Inter', value: 'Inter' },
        { label: 'Poppins', value: 'Poppins' },
        { label: 'Lato', value: 'Lato' },
        { label: 'Montserrat', value: 'Montserrat' },
    ];

    useEffect(() => {
        loadSavedSettings();
    }, []);

    const loadSavedSettings = async () => {
        try {
            const savedFontSize = await AsyncStorage.getItem(STORAGE_KEYS.FONT_SIZE);
            const savedFontFamily = await AsyncStorage.getItem(STORAGE_KEYS.FONT_FAMILY);
            const savedTextStyle = await AsyncStorage.getItem(STORAGE_KEYS.TEXT_STYLE);

            if (savedFontSize) {
                const size = parseFloat(savedFontSize);
                setFontSize(size);
                setTempFontSize(size);
            }
            if (savedFontFamily) {
                setFontFamily(savedFontFamily);
                setTempFontFamily(savedFontFamily);
            }
            if (savedTextStyle) {
                const styles = JSON.parse(savedTextStyle);
                setTextStyle(styles);
                setTempTextStyle(styles);
            }
        } catch (error) {
            console.log('Error loading settings:', error);
        }
    };

    const handleSave = async () => {
        try {
            // Update actual state
            setFontSize(tempFontSize);
            setFontFamily(tempFontFamily);
            setTextStyle([...tempTextStyle]);

            // Save to AsyncStorage
            await AsyncStorage.setItem(STORAGE_KEYS.FONT_SIZE, tempFontSize.toString());
            await AsyncStorage.setItem(STORAGE_KEYS.FONT_FAMILY, tempFontFamily);
            await AsyncStorage.setItem(STORAGE_KEYS.TEXT_STYLE, JSON.stringify(tempTextStyle));

            setMenuVisible(false);
        } catch (error) {
            console.log('Error saving settings:', error);
        }
    };


    const toggleTextStyle = (styleName) => {
        if (tempTextStyle.includes(styleName)) {
            setTempTextStyle(tempTextStyle.filter(s => s !== styleName));
        } else {
            setTempTextStyle([...tempTextStyle, styleName]);
        }
    };

    const getFontFamily = () => {
        const isBold = tempTextStyle.includes('Bold');
        const isItalic = tempTextStyle.includes('Italic');

        if (isBold && isItalic) return `${tempFontFamily}-BoldItalic`;
        if (isBold) return `${tempFontFamily}-Bold`;
        if (isItalic) return `${tempFontFamily}-Italic`;
        return `${tempFontFamily}-Regular`;
    };

    const getTextDecoration = () => {
        return tempTextStyle.includes('Underline') ? 'underline' : 'none';
    };

    const openModal = () => {
        // Set temporary state to current saved state
        setTempFontSize(fontSize);
        setTempFontFamily(fontFamily);
        setTempTextStyle([...textStyle]);
        setMenuVisible(true);
    };

    useEffect(() => {
        if (menuVisible) {

            setTempFontSize(fontSize);
        }
    }, [menuVisible]);


    const renderItem = ({ item, index }) => {
        let displayNumber = '-----';

        if (scheduleType === 'Reg No') {
            displayNumber = item.vehicle_registration_no || '-----';
        } else if (scheduleType === 'Unreg No') {
            displayNumber = item.vehicle_chassis_no || '-----';
        } else if (scheduleType === 'Eng No') {
            displayNumber = item.vehicle_engine_no || '-----';
        }

        return (

            <TouchableOpacity
                key={item.id}
                style={{
                    flexDirection: 'row',
                    backgroundColor: '#fff',
                    padding: 10,
                    marginBottom: 7,
                    borderRadius: 5,
                    borderWidth: 1,
                    borderColor: '#ddd',
                    alignItems: 'center',
                    marginTop: 5
                }}
                // onPress={() => {
                //     if (userType === 'SubAdmin') {
                //         getLocationAndNavigate(item);
                //     } else {
                //         navigation.navigate('DetailScreen', { vehicleData: item });
                //     }
                // }}
                // onPress={() => navigation.navigate('DetailScreen', { vehicleData: item })}

                onPress={() =>
                    navigation.navigate('DetailScreen', {
                        vehicleData: item,
                        onDelete: (deletedVehicleId) => {
                            // Remove deleted vehicle from SearchVehicle state
                            setSearchVehicle(prev =>
                                prev.filter(v => v.full_vehicle_id !== deletedVehicleId)
                            );
                            setTotalCount(prev => prev - 1); // optional: update total count
                        }
                    })
                }



                activeOpacity={1}
            >
                <View
                    style={{
                        width: '10%',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}>
                    {item.vehicle_type === "CAR" ? (
                        <Image
                            source={require('../assets/images/car.png')}
                            style={{ width: 18, height: 18, resizeMode: 'contain' }}
                        />
                    ) : item.vehicle_type === "TW" ? (
                        <Image
                            source={require('../assets/images/sportbike.png')}
                            style={{ width: 18, height: 18, resizeMode: 'contain' }}
                        />
                    ) : item.vehicle_type === "CV" ? (
                        <Image
                            source={require('../assets/images/truck.png')}
                            style={{ width: 18, height: 18, resizeMode: 'contain' }}
                        />
                    ) : item.vehicle_type === "OTHER" ? (
                        <Image
                            source={Other}
                            style={{
                                height: 18,
                                width: 18,
                                resizeMode: 'contain',
                                tintColor: 'black',
                            }}
                        />
                    ) : null}
                </View>



                <View style={{ width: '40%', justifyContent: 'center', alignItems: 'flex-start' }}>
                    <Text style={{
                        fontSize: scheduleType === "Chassis No" ? 15 : fontSize,// Android में _10ssp के equivalent
                        textAlign: 'center',
                        color: 'black',
                        fontFamily: getFontFamily(), textDecorationLine: getTextDecoration(), // font_semibold के equivalent
                        includeFontPadding: false, // Android-like text rendering
                        textAlignVertical: 'center'
                    }}>
                        {displayNumber}
                    </Text>

                </View>
                <View style={{ width: '50%', justifyContent: 'center', alignItems: 'flex-start' }}>
                    <Text style={{
                        fontSize: scheduleType === "Chassis No" ? 15 : 15, // Android में _10ssp के equivalent
                        textAlign: 'left',
                        color: 'black',
                        fontFamily: 'Inter-SemiBold', // font_semibold के equivalent
                        includeFontPadding: false, // Android-like text rendering
                        textAlignVertical: 'center'
                    }}>
                        {item.vehicle_product || '-----'}
                    </Text>

                </View>


            </TouchableOpacity>
        );
    };

    const renderGridItem = ({ item }) => (
        <TouchableOpacity
            key={item.id}
            style={{
                backgroundColor: '#fff',
                padding: 6,
                margin: 5,
                borderRadius: 5,
                borderWidth: 1,
                borderColor: '#ddd',
                width: '45%',
            }}
            // onPress={() => {
            //     if (userType === 'SubAdmin') {
            //         getLocationAndNavigate(item);
            //     } else {
            //         navigation.navigate('DetailScreen', { vehicleData: item });
            //     }
            // }}
            onPress={() => navigation.navigate('DetailScreen', { vehicleData: item })}
            activeOpacity={1}
        >

        </TouchableOpacity>
    );

    const renderStateItem = ({ item }) => (
        <TouchableOpacity
            style={{
                paddingVertical: 10,
                paddingHorizontal: 15,
                backgroundColor: 'white',
                flexDirection: 'row', justifyContent: 'space-between',
                borderBottomWidth: 1,
                borderColor: '#ccc'
            }}
            onPress={() => {
                setTempSelectedState(item.value);
                setSelectedStateOption(item.label);
                setIsStateVisible(false);
            }}
        >
            <Text style={{ fontSize: 16, color: 'black', fontFamily: 'Inter-Regular' }}>{item.label}</Text>

            {selectedStateOption === item.label && (
                <Entypo name="check" size={20} color="green" />
            )}
        </TouchableOpacity>
    );


    const SearchVehicleApi = async (SearchText) => {


        const storedAgencyId = await AsyncStorage.getItem('rent_agency_id');


        setSearchLoading(true);

        let apiTypeKey = '';
        if (scheduleType === 'Reg No') {
            apiTypeKey = 'Reg No';
        } else if (scheduleType === 'Unreg No') {
            apiTypeKey = 'Chassis No';
        } else if (scheduleType === 'Eng No') {
            apiTypeKey = 'Eng No';
        }
        try {
            const response = await fetch(ENDPOINTS.Search_Vehicle, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    type: apiTypeKey,
                    number: SearchText,
                    rent_agency_id: storedAgencyId
                }),
            });

            // Check the status code first
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const result = await response.json();
            console.log("result", result);
            if (result.code == 200) {
                setSearchVehicle(result.payload);
                setIsSearched(true);
                setSearchPerformed(true);
                setTotalCount(result.total_records_count);
                setSearchQuery('');

                setText('');

            } else {
                setSearchVehicle([]); // Set empty array if the result is not correct
                setSearchPerformed(true);
                console.log('Error: Failed to load data');

            }
        } catch (error) {
            console.log('Error fetching data:', error.message);
            setSearchPerformed(true);
        } finally {
            setSearchLoading(false);
        }
    };
    return (
        <View style={{ flex: 1, backgroundColor: 'white' }}>
            {/* Header Section */}
            <View
                style={{
                    backgroundColor: colors.Brown,
                    paddingVertical: 15,
                    paddingHorizontal: 20,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}>


                <Text
                    style={{
                        color: 'white',
                        fontSize: 20,
                        fontWeight: 'bold',
                        fontFamily: 'Inter-Bold',
                    }}>
                    Rana Corporation
                </Text>

                <TouchableOpacity
                    style={{
                        width: '15%',
                        justifyContent: 'center',
                        alignItems: 'center',
                        position: 'absolute',
                        right: 5,
                        top: 5,

                        height: 50,

                    }}
                    onPress={openModal}>
                    <Image source={setting} style={{ width: 26, height: 26, tintColor: 'white' }} />
                </TouchableOpacity>


                {/* <Text style={{ fontSize: 14, color: 'white', fontFamily: 'Inter-Bold' }}>
          ({totalItems})
        </Text> */}




                {/* <TouchableOpacity style={{ position: 'absolute', top: 10, right: 8 }} onPress={refreshData}>

          <Image source={remove} style={{ width: 30, height: 30, tintColor: 'white' }} />
        </TouchableOpacity> */}

            </View>

            {/* Empty Box (Can be used for content) */}
            {/* {!Name ? (
                <WelcomeShimmer />
            ) : (
                <View
                    style={{
                        width: '100%',
                        justifyContent: 'flex-start',
                        alignItems: 'center',
                        flexDirection: 'row',
                        paddingLeft: 10,


                        height: 20,

                    }}
                >
                    <Text
                        style={{
                            color: 'black',
                            fontSize: 15,

                            fontFamily: 'Inter-Bold',
                        }}>
                        Welcome
                    </Text>
                    <Text
                        style={{
                            color: 'black',
                            fontSize: 15,

                            fontFamily: 'Inter-Regular',
                            marginLeft: 5
                        }}>
                        :- {Name}
                    </Text>

                </View>
            )} */}


            <View
                style={{ flex: 1, backgroundColor: 'white' }}
            >


                {days !== 0 && (

                    <View style={{ width: '100%', justifyContent: 'center', flexDirection: 'row', gap: 7, paddingVertical: 3 }}>



                        <View
                            style={{

                                flexDirection: 'row',
                                alignItems: 'center',
                                borderColor: colors.Brown,
                                borderWidth: 1,
                                borderRadius: 8,
                                backgroundColor: 'white',
                                paddingHorizontal: 10,
                                height: 50,
                                width: '83%'
                            }}
                        >
                            <Ionicons name="search-outline" size={20} color="gray" style={{ marginRight: 8 }} />
                            <TextInput
                                style={{
                                    flex: 1,
                                    fontSize: 14,
                                    fontFamily: 'Inter-Regular',
                                    color: 'black',

                                }}
                                placeholder={
                                    scheduleType === 'Reg No'
                                        ? 'Vehicle No'
                                        : scheduleType === 'Unreg No'
                                            ? 'Chassis No'
                                            : 'Engine No'
                                }
                                placeholderTextColor="#ccc"
                                value={searchQuery}
                                onFocus={handleFocus}
                                onBlur={handleBlur}
                                maxLength={scheduleType === 'Reg No' ? 4 : 5}
                                keyboardType={scheduleType === 'Reg No' ? 'phone-pad' : 'email-address'}
                                // onChangeText={setSearchQuery}
                                // onChangeText={handleTextChange}

                                onChangeText={(text) => {
                                    const filtered = text.replace(/[^a-zA-Z0-9]/g, ''); // allow letters and numbers

                                    setSearchQuery(filtered);
                                    if (
                                        (scheduleType === 'Reg No' && filtered.length === 4) ||
                                        ((scheduleType === 'Unreg No' || scheduleType === 'Eng No') && filtered.length === 5)
                                    ) {
                                        // handleSearch(filtered);

                                        SearchVehicleApi(filtered);

                                        setText(filtered); // store in 'text' state

                                    } else if (filtered.length == 0) {
                                        setSearchVehicle([]); // ✅ clear results when input is empty

                                    } else {
                                        // loadAllFromDB(); // reload full list if less than 4 digits
                                    }
                                }}
                            />

                            {searchQuery ? (
                                <TouchableOpacity
                                    onPress={() => {
                                        setSearchQuery('');
                                        setSearchVehicle([]);
                                    }
                                    }
                                    style={{
                                        padding: 5,
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                    }}
                                >
                                    <Entypo name="cross" size={20} color="black" />
                                </TouchableOpacity>
                            ) : null}
                        </View>
                        <View style={{ position: 'relative', width: '12%' }}>
                            <TouchableOpacity
                                style={{
                                    backgroundColor: 'white',
                                    paddingVertical: 11,
                                    borderRadius: 8,
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    borderColor: colors.Brown,
                                    backgroundColor: colors.Brown,
                                    borderWidth: 1,
                                    width: '100%',

                                }}
                                onPress={() => {
                                    let nextType;
                                    if (scheduleType === 'Reg No') {
                                        nextType = 'Unreg No';
                                    } else if (scheduleType === 'Unreg No') {
                                        nextType = 'Eng No';
                                    } else {
                                        nextType = 'Reg No';
                                    }
                                    setScheduleType(nextType);
                                    setVisibleType(nextType);
                                    setSearchQuery('');         // ✅ Clear search input
                                    setText(null);              // ✅ Clear text state (used in API)
                                    setSearchVehicle([]);
                                }}

                            >

                                {/* Left Arrow if Unreg */}
                                {/* {scheduleType !== 'Reg No' && (
                                <MaterialIcons
                                    name='arrow-back-ios'
                                    color='black'
                                    size={20}
                                />
                            )} */}

                                <Text
                                    style={{
                                        fontSize: 13,
                                        fontFamily: 'Inter-Regular',
                                        color: 'black',
                                        textAlign: 'center',
                                        flex: 1,
                                    }}
                                >
                                    <Ionicons name="swap-horizontal" size={25} color="white" />
                                </Text>

                                {/* Right Arrow if Reg */}
                                {/* {scheduleType === 'Reg No' && (
                                <MaterialIcons
                                    name='arrow-forward-ios'
                                    color='black'
                                    size={20}
                                />
                            )} */}
                            </TouchableOpacity>
                        </View>

                        {/* <TouchableOpacity
                        style={{
                            width: '10%',
                            borderWidth: 1,
                            justifyContent: 'center',
                            alignItems: 'center',
                            borderColor: '#ccc',
                            borderRadius: 8,
                            flexDirection: 'row',
                            backgroundColor: colors.Brown
                        }}
                        onPress={() => {
                            setSelectedOption(listType); // pre-fill current view
                            setIsDropdownVisible(true);
                        }}
                    >
                        <AntDesign name="filter" size={22} color="white" />
                    </TouchableOpacity> */}

                        <Modal
                            animationType="slide"
                            transparent={true}
                            visible={isDropdownVisible}
                            onRequestClose={() => setIsDropdownVisible(false)}
                        >
                            <TouchableOpacity
                                style={{
                                    flex: 1,

                                    justifyContent: 'flex-end',
                                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                                }}
                                activeOpacity={1}
                                onPress={() => setIsDropdownVisible(false)}
                            >
                                <View

                                    style={{
                                        flexDirection: 'row',
                                        justifyContent: 'flex-end',
                                        width: '100%',
                                        paddingVertical: 5,

                                    }}>
                                    <TouchableOpacity
                                        onPress={() => {
                                            setIsDropdownVisible(false);
                                            setIsStateVisible(false);
                                        }}
                                        style={{
                                            marginRight: 10,
                                            backgroundColor: 'white',
                                            borderRadius: 50,
                                        }}>
                                        <Entypo name="cross" size={25} color="black" />
                                    </TouchableOpacity>
                                </View>
                                <View
                                    style={{
                                        backgroundColor: 'white',
                                        borderTopLeftRadius: 20,
                                        borderTopRightRadius: 20,
                                        padding: 20,
                                        paddingBottom: 40,
                                        height: 450

                                    }}
                                    onStartShouldSetResponder={() => true} // Prevent modal from closing on content click
                                    onTouchEnd={e => e.stopPropagation()}
                                >
                                    <Text style={{ fontSize: 16, fontFamily: 'Inter-Bold', marginBottom: 15, color: 'grey', fontFamily: 'Inter-Regular' }}>
                                        Select Design
                                    </Text>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-around', width: '95%' }}>
                                        {dropdownData.map((item) => (
                                            <TouchableOpacity
                                                key={item.value}
                                                style={{
                                                    flexDirection: 'row',
                                                    alignItems: 'center',
                                                    marginVertical: 8,
                                                    paddingHorizontal: 15,
                                                    paddingVertical: 10,
                                                    borderRadius: 8,
                                                    backgroundColor: selectedOption === item.value ? '#c5e8e4' : 'transparent',

                                                }}
                                                onPress={() => {
                                                    setSelectedOption(item.value);
                                                    setSelectedDropdownItem(item.value);
                                                }
                                                }
                                            >
                                                <View
                                                    style={{
                                                        height: 20,
                                                        width: 20,
                                                        borderRadius: 10,
                                                        borderWidth: 2,
                                                        borderColor: colors.Brown,
                                                        justifyContent: 'center',
                                                        alignItems: 'center',
                                                        marginRight: 12,
                                                        flexDirection: 'row', borderWidth: 1
                                                    }}
                                                >
                                                    {selectedOption === item.value && (
                                                        <View
                                                            style={{
                                                                height: 10,
                                                                width: 10,
                                                                borderRadius: 5,
                                                                backgroundColor: colors.Brown,
                                                            }}
                                                        />
                                                    )}
                                                </View>
                                                <Text style={{ fontSize: 16, fontFamily: 'Inter-Regular', color: 'black', fontFamily: 'Inter-Regular' }}>{item.label}</Text>
                                            </TouchableOpacity>

                                        ))}
                                    </View>

                                    {/* State Selection */}
                                    <View style={{ margin: 20 }}>
                                        {/* State Selection Label */}
                                        <Text
                                            style={{
                                                fontSize: 16,
                                                fontFamily: 'Inter-Bold',
                                                marginBottom: 15,
                                                color: 'grey',
                                            }}
                                        >
                                            Select State
                                        </Text>

                                        {/* Dropdown Field */}
                                        <View style={{}}>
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
                                                onPress={() => {
                                                    setIsStateVisible(!isStateVisible);
                                                    setSearchQuery2('');
                                                }}
                                            >
                                                <Text style={{ fontSize: 16, color: 'black', fontFamily: 'Inter-Regular' }}>{selectedStateOption}</Text>
                                                <Ionicons
                                                    name={isStateVisible ? 'chevron-up' : 'chevron-down'}
                                                    size={20}
                                                    color="black"
                                                />
                                            </TouchableOpacity>

                                            {/* Dropdown List */}
                                            <Modal
                                                animationType="fade"
                                                transparent={true}
                                                visible={isStateVisible}
                                                onRequestClose={() => setIsStateVisible(false)}
                                            >
                                                <View
                                                    style={{
                                                        flex: 1,
                                                        backgroundColor: 'rgba(0,0,0,0.5)',
                                                        justifyContent: 'center',
                                                        alignItems: 'center',
                                                    }}
                                                >
                                                    <View
                                                        style={{
                                                            flexDirection: 'row',
                                                            justifyContent: 'flex-end',
                                                            width: '80%',


                                                            backgroundColor: 'white'
                                                        }}>
                                                        <View style={{
                                                            width: '80%', borderBottomWidth: 1, borderColor: '#ccc', flexDirection: 'row', justifyContent: 'center', paddingVertical: 10, alignItems: 'center', borderTopLeftRadius: 10,

                                                        }}>
                                                            <Text style={{ color: 'black', fontFamily: 'Inter-regular', fontSize: 16 }}>Select State(राज्य चुनें)</Text>
                                                        </View>
                                                        <View style={{ width: '20%', borderBottomWidth: 1, borderColor: '#ccc', flexDirection: 'row', justifyContent: 'center', paddingVertical: 10, alignItems: 'center', borderTopRightRadius: 10, }}>
                                                            <TouchableOpacity
                                                                onPress={() => {
                                                                    setIsStateVisible(false);

                                                                }}
                                                                style={{
                                                                    marginRight: 5,
                                                                    backgroundColor: 'white',
                                                                    borderRadius: 50,
                                                                }}>
                                                                <Entypo name="cross" size={30} color="grey" />
                                                            </TouchableOpacity>

                                                        </View>
                                                    </View>

                                                    {/* Search Input */}
                                                    <View
                                                        style={{
                                                            backgroundColor: 'white',
                                                            width: '80%',
                                                            flexDirection: 'row',
                                                            alignItems: 'center',
                                                            borderWidth: 1,
                                                            borderColor: '#ccc',
                                                            paddingHorizontal: 10,

                                                        }}
                                                    >
                                                        <Feather name="search" size={20} color="#999" style={{ marginRight: 8 }} />
                                                        <TextInput
                                                            placeholder="Search"
                                                            placeholderTextColor="#999"

                                                            value={searchQuery2}
                                                            onChangeText={setSearchQuery2}
                                                            style={{
                                                                flex: 1,
                                                                paddingVertical: 10,
                                                                fontSize: 16,
                                                                fontFamily: 'Inter-Regular',
                                                                color: 'black',
                                                            }}
                                                        />

                                                        {searchQuery2 ? (
                                                            <TouchableOpacity
                                                                onPress={() => {
                                                                    setSearchQuery2('');

                                                                }
                                                                }
                                                                style={{
                                                                    padding: 5,
                                                                    justifyContent: 'center',
                                                                    alignItems: 'center',
                                                                }}
                                                            >
                                                                <Entypo name="cross" size={20} color="black" />
                                                            </TouchableOpacity>
                                                        ) : null}
                                                    </View>
                                                    <View
                                                        style={{
                                                            backgroundColor: 'white',
                                                            width: '80%',
                                                            maxHeight: '70%',


                                                        }}
                                                    >
                                                        <FlatList
                                                            data={filteredStates}
                                                            showsVerticalScrollIndicator={false}
                                                            renderItem={renderStateItem}
                                                            keyExtractor={(item) => item.value}
                                                            keyboardShouldPersistTaps="handled"
                                                        />


                                                    </View>
                                                </View>
                                            </Modal>
                                        </View>
                                    </View>



                                    {/* Buttons */}
                                    <View
                                        style={{
                                            flexDirection: 'row',
                                            justifyContent: 'space-between',
                                            marginTop: 25,

                                        }}
                                    >
                                        <TouchableOpacity
                                            onPress={() => {
                                                setIsDropdownVisible(false);
                                                setIsStateVisible(false);
                                            }}
                                            style={{
                                                paddingVertical: 10,
                                                paddingHorizontal: 20,
                                                backgroundColor: '#ccc',
                                                borderRadius: 8,
                                                width: '45%',
                                                justifyContent: 'center', alignItems: 'center'
                                            }}
                                        >
                                            <Text style={{ fontFamily: 'Inter-Bold', color: 'black' }}>Cancel</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            onPress={async () => {
                                                try {
                                                    setListType(selectedOption);
                                                    await AsyncStorage.setItem('selected_view_type', selectedOption);
                                                    // Fetch the previous state
                                                    const previousState = await AsyncStorage.getItem('selected_state');

                                                    // Determine which state to save
                                                    const stateToSave = tempSelectedState ?? previousState ?? 'All';

                                                    // Update UI and AsyncStorage
                                                    setSelectedState(stateToSave);
                                                    await AsyncStorage.setItem('selected_state', stateToSave);

                                                    // ✅ Set selectedStateOption from label
                                                    const label = StateData.find(item => item.value === stateToSave)?.label;
                                                    if (label) setSelectedStateOption(label);
                                                } catch (e) {
                                                    console.error('Error saving view type', e);
                                                }
                                                setIsDropdownVisible(false);
                                                setIsStateVisible(false);

                                                setSearchVehicle([]);
                                            }}

                                            style={{
                                                paddingVertical: 10,
                                                paddingHorizontal: 20,
                                                backgroundColor: colors.Brown,
                                                borderRadius: 8,
                                                width: '45%',
                                                justifyContent: 'center', alignItems: 'center'
                                            }}
                                        >
                                            <Text style={{ fontFamily: 'Inter-Bold', color: 'white' }}>Apply</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        </Modal>



                    </View>
                )}

                <View style={{ paddingHorizontal: 10, backgroundColor: 'white' }}>

                </View>


                {SearchLoading ? (
                    <View
                        style={{
                            flex: 1,
                            justifyContent: 'center',
                            alignItems: 'center',
                            marginTop: 30,
                        }}>
                        <ActivityIndicator size='small' color='black' />
                    </View>


                ) : SearchVehicle.length === 0 && !searchPerformed ? (
                    <View
                        style={{
                            flex: 1,

                            padding: 10,
                            backgroundColor: 'white',
                        }}
                    >


                        {/* Weslcome Text */}
                        {/* <Text
                            style={{
                                fontSize: 20,
                                fontFamily: 'Inter-Bold',
                                color: colors.Brown,
                                marginBottom: 20,
                            }}
                        >
                            Welcome!
                        </Text> */}

                        {/* Easy Reppo Icon Box */}
                        <View
                            style={{
                                backgroundColor: 'white',
                                width: '100%',
                                borderRadius: 12,
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: 18,
                                borderColor: colors.Brown,
                                borderWidth: 1,
                                paddingVertical: 5,

                                shadowColor: '#000',
                                shadowOffset: { width: 0, height: 2 },
                                shadowOpacity: 0.2,
                                shadowRadius: 4,
                                elevation: 5,
                            }}
                        >
                            <Image
                                source={require('../assets/images/logo.png')} // replace with Easy Reppo icon if available
                                style={{ width: 100, height: 100, resizeMode: 'contain' }}
                            />
                            {/* <Text
                                style={{
                                    fontSize: 16,
                                    fontFamily: 'Inter-Bold',
                                    color: colors.Brown,
                                    textAlign: 'center',
                                }}
                            >
                                Easy Reppo
                            </Text> */}
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 10 }}>
                            {!Name ? (
                                <WelcomeShimmer />
                            ) : (
                                <>
                                    <Text
                                        style={{
                                            fontSize: 20,
                                            fontFamily: 'Inter-Bold',
                                            color: '#333',
                                        }}
                                    >
                                        Summary Of
                                    </Text>
                                    <Text
                                        style={{
                                            color: 'black',
                                            fontSize: 20,
                                            fontFamily: 'Inter-Bold',
                                            marginLeft: 5,
                                            textTransform: 'capitalize',
                                        }}
                                    >
                                        {Name}
                                    </Text>
                                </>
                            )}
                        </View>






                        {/* Info Box Row */}
                        <View
                            style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                gap: 10, // Optional: Add spacing between boxes (React Native 0.71+)
                                marginTop: 15,
                            }}
                        >
                            {days !== 0 && (
                                <View
                                    style={{
                                        flex: 1,
                                        backgroundColor: 'white',
                                        padding: 20,
                                        borderRadius: 12,
                                        alignItems: 'center',
                                        borderColor: colors.Brown,
                                        borderWidth: 1,
                                    }}
                                >
                                    <Image source={Edit} style={{ width: 50, height: 50 }} />

                                    <Text
                                        style={{
                                            fontSize: 16,
                                            fontFamily: 'Inter-Regular',
                                            color: 'black',
                                            marginTop: 7,
                                            textAlign: 'center'
                                        }}
                                    >
                                        Records
                                    </Text>
                                    {!totalCount ? (
                                        <DigitSizedShimmer />
                                    ) : (
                                        <Text
                                            style={{
                                                fontSize: 14,
                                                fontFamily: 'Inter-Bold',
                                                marginTop: 7,
                                                color: 'black',
                                            }}
                                        >
                                            {formatIndianNumber(totalCount)}
                                        </Text>
                                    )}
                                </View>
                            )}
                            {/* Remaining Days Box */}
                            <View
                                style={{
                                    flex: 1,
                                    backgroundColor: 'white',
                                    padding: 20,
                                    borderRadius: 12,
                                    alignItems: 'center',
                                    borderColor: colors.Brown,
                                    borderWidth: 1,
                                }}
                            >
                                <Image source={remain} style={{ width: 50, height: 50 }} resizeMode="contain" />

                                <Text
                                    style={{
                                        fontSize: 16,
                                        fontFamily: 'Inter-Regular',
                                        color: 'black',
                                        marginTop: 7,
                                        textAlign: 'center'
                                    }}
                                >
                                    Days Left
                                </Text>
                                {remainingday === null || remainingday === undefined ? (
                                    <DigitSizedShimmer />
                                ) : (
                                    <Text
                                        style={{
                                            fontSize: 14,
                                            fontFamily: 'Inter-Bold',
                                            marginTop: 7,
                                            color: 'black',
                                        }}
                                    >
                                        {remainingday}
                                    </Text>
                                )}
                            </View>

                            {/* Account Status Box */}
                            <View
                                style={{
                                    flex: 1,
                                    backgroundColor: 'white',
                                    padding: 20,
                                    borderRadius: 12,
                                    alignItems: 'center',
                                    borderColor: colors.Brown,
                                    borderWidth: 1,
                                }}
                            >
                                <Image source={accountstatus} style={{ width: 50, height: 50 }} resizeMode="contain" />

                                <Text
                                    style={{
                                        fontSize: 16,
                                        fontFamily: 'Inter-Regular',
                                        color: 'black',
                                        marginTop: 7,
                                        textAlign: 'center'
                                    }}
                                >
                                    Status
                                </Text>

                                <Text
                                    style={{
                                        fontSize: 14,
                                        fontFamily: 'Inter-Bold',
                                        marginTop: 7,
                                        color: days === 0 ? 'red' : 'green',// Green for Active, red for Inactive
                                    }}
                                >
                                    {days === 0 ? 'Schedule Expired' : 'Active'}
                                </Text>
                            </View>
                        </View>


                    </View>

                ) :
                    SearchVehicle.length === 0 && searchPerformed ? (
                        <View
                            style={{ height: 600, justifyContent: 'center', alignItems: 'center' }}>
                            <Image source={vehicle} style={{ width: 70, height: 70, marginTop: 30, }} />
                            <Text
                                style={{
                                    fontFamily: 'Inter-Regular',
                                    color: 'red',
                                    marginTop: 20

                                }}>
                                No Vehicles Found
                            </Text>
                        </View>
                    ) : (
                        <>
                            {isSearched && (
                                <View style={{
                                    padding: 10,
                                    width: '100%',
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                    paddingHorizontal: 15,
                                    borderBottomWidth: 1,
                                    borderColor: 'black',
                                    backgroundColor: '#E8E8E8'

                                }}>
                                    <Text style={{ color: 'black', fontFamily: 'Inter-Regular' }}>
                                        {SearchVehicle.length} Vehicles Found
                                    </Text>
                                    <TouchableOpacity onPress={() => {
                                        setSearchQuery('');
                                        setSearchVehicle([]);
                                        setIsSearched(false);

                                        setSearchPerformed(false);

                                    }}>
                                        <Text style={{ color: 'black', fontFamily: 'Inter-Regular' }}>Clear</Text>
                                    </TouchableOpacity>
                                </View>
                            )}

                            {isSearched && (
                                <FlatList
                                    data={SearchVehicle}
                                    extraData={SearchVehicle}
                                    keyExtractor={(item) => item.full_vehicle_id.toString()}
                                    renderItem={listType === 'Grid' ? renderGridItem : renderItem}
                                    numColumns={listType === 'Grid' ? 2 : 1}
                                    key={listType === 'Grid' ? 'g' : 'l'} // Force re-render on layout change
                                    // onEndReached={loadMoreData}
                                    // onEndReachedThreshold={0.5}
                                    // ListFooterComponent={loadingMore && <ActivityIndicator size="small" color={colors.primary} />}
                                    keyboardShouldPersistTaps="handled"
                                    // refreshControl={
                                    //   <RefreshControl
                                    //     refreshing={refreshing}
                                    //     onRefresh={onRefresh}
                                    //     colors={['#9Bd35A', '#689F38']}
                                    //   />
                                    // }
                                    contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: keyboardVisible ? 340 : 80 }}
                                    columnWrapperStyle={listType === 'Grid' ? { justifyContent: 'space-between' } : null}

                                />

                            )}
                        </>
                    )
                }

            </View>



            <View style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0
            }}>
                <Bottomtab />
            </View>

            <Modal
                animationType="fade"
                transparent={true}
                visible={CloseAppModal}
                onRequestClose={closeExitModal}>
                <TouchableOpacity
                    style={{
                        flex: 1,
                        justifyContent: 'center',
                        alignItems: 'center',
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    }}
                    onPress={closeExitModal}
                    activeOpacity={1}>
                    <View
                        style={{
                            backgroundColor: 'white',
                            padding: 20,
                            borderRadius: 8,
                            width: '80%',
                            alignItems: 'center',
                        }}
                        onStartShouldSetResponder={() => true} // Prevent modal from closing on content click
                        onTouchEnd={e => e.stopPropagation()}>
                        <Text style={{
                            fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: 'black', fontFamily: 'Inter-Medium'
                        }}>
                            Confirmation
                        </Text>
                        <Text style={{ fontSize: 14, marginBottom: 20, textAlign: 'center', color: 'black', fontFamily: 'Inter-Medium' }}>
                            Are you sure you want to Really Exit ?
                        </Text>

                        <View
                            style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                width: '100%',
                            }}>
                            <TouchableOpacity
                                style={{
                                    backgroundColor: '#ddd',
                                    padding: 10,
                                    borderRadius: 5,
                                    width: '45%',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}
                                onPress={closeExitModal}>
                                <Text
                                    style={{
                                        color: 'black',
                                        fontWeight: 'bold',
                                        fontFamily: 'Inter-Regular',
                                    }}>
                                    No
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={{
                                    backgroundColor: colors.Brown,
                                    padding: 10,
                                    borderRadius: 5,
                                    width: '45%',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}
                                onPress={confirmExit}>
                                <Text
                                    style={{
                                        color: 'white',
                                        fontWeight: 'bold',
                                        fontFamily: 'Inter-Regular',
                                    }}>
                                    Yes
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableOpacity>
            </Modal>

            <Modal
                animationType="fade"
                transparent={true}
                visible={ConfrimationModal}
                onRequestClose={closeconfirmodal}>
                <TouchableOpacity
                    style={{
                        flex: 1,
                        justifyContent: 'center',
                        alignItems: 'center',
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    }}
                    onPress={closeconfirmodal}
                    activeOpacity={1}>
                    <View
                        style={{
                            backgroundColor: 'white',
                            padding: 20,
                            borderRadius: 8,
                            width: '80%',
                            alignItems: 'center',
                        }}
                        onStartShouldSetResponder={() => true} // Prevent modal from closing on content click
                        onTouchEnd={e => e.stopPropagation()}>
                        <Text style={{
                            fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: 'black', fontFamily: 'Inter-Medium'
                        }}>
                            Logout
                        </Text>
                        <Text style={{ fontSize: 14, marginBottom: 20, textAlign: 'center', color: 'black', fontFamily: 'Inter-Medium' }}>
                            Are you sure you want to Logout ?
                        </Text>

                        <View
                            style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                width: '100%',
                            }}>
                            <TouchableOpacity
                                style={{
                                    backgroundColor: '#ddd',
                                    padding: 10,
                                    borderRadius: 5,
                                    width: '45%',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}
                                onPress={closeconfirmodal}>
                                <Text
                                    style={{
                                        color: 'black',
                                        fontWeight: 'bold',
                                        fontFamily: 'Inter-Regular',
                                    }}>
                                    No
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={{
                                    backgroundColor: colors.Brown,
                                    padding: 10,
                                    borderRadius: 5,
                                    width: '45%',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}
                                onPress={confirmLogout}>
                                <Text
                                    style={{
                                        color: 'white',
                                        fontWeight: 'bold',
                                        fontFamily: 'Inter-Regular',
                                    }}>
                                    Yes
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Modal Menu */}
            <Modal visible={menuVisible} transparent animationType="slide" onRequestClose={() => setMenuVisible(false)}>
                <TouchableOpacity style={styles.overlay} onPress={() => setMenuVisible(false)}>
                    <TouchableOpacity style={styles.modalBox} activeOpacity={1} onPress={(e) => e.stopPropagation()}>
                        <Text style={styles.title}>Vehicle Number Settings</Text>

                        {/* Preview */}
                        <View style={styles.previewBox}>
                            <Text
                                style={{
                                    fontFamily: getFontFamily(),
                                    fontSize: tempFontSize,
                                    textDecorationLine: getTextDecoration(),
                                    color: '#000',
                                }}
                            >
                                MH-12-AB-1234
                            </Text>
                        </View>

                        {/* Font Family Dropdown */}
                        <Text style={styles.sliderLabel}>Font Family</Text>
                        <Dropdown
                            style={styles.dropdown}
                            data={fontFamilies}
                            labelField="label"
                            valueField="value"
                            placeholder="Select Font Family"
                            autoScroll={false}
                            value={tempFontFamily}
                            placeholderStyle={{ color: '#999', fontFamily: 'Inter-Regular', fontSize: 14 }}
                            selectedTextStyle={{ color: '#000', fontFamily: 'Inter-Regular', fontSize: 14 }}
                            onChange={(item) => setTempFontFamily(item.value)}
                            renderItem={(item) => (
                                <View style={styles.dropdownItem}>
                                    <Text style={{ color: '#000', fontFamily: 'Inter-Regular', fontSize: 14 }}>{item.label}</Text>
                                </View>
                            )}
                        />

                        {/* Font Size Slider */}
                        <Text style={styles.sliderLabel}>Font Size: {Math.round(tempFontSize)}</Text>
                        <CustomSlider
                            min={10}
                            max={20}
                            step={1}
                            value={tempFontSize}
                            onValueChange={(val) => setTempFontSize(val)}
                        />

                        {/* Text Style Buttons */}
                        <Text style={styles.sliderLabel}>Text Style</Text>
                        <View style={styles.textStyleContainer}>
                            {['Bold', 'Italic', 'Underline'].map((styleName) => (
                                <TouchableOpacity
                                    key={styleName}
                                    onPress={() => toggleTextStyle(styleName)}
                                    style={[
                                        styles.textStyleButton,
                                        tempTextStyle.includes(styleName) && styles.textStyleButtonActive
                                    ]}
                                >
                                    <Text style={[
                                        styles.textStyleButtonText,
                                        tempTextStyle.includes(styleName) && styles.textStyleButtonTextActive
                                    ]}>
                                        {styleName}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* Footer Buttons */}
                        <View style={styles.footer}>
                            <TouchableOpacity
                                onPress={() => {
                                    setTempFontSize(fontSize);
                                    setTempFontFamily(fontFamily);
                                    setTempTextStyle([...textStyle]);
                                    setMenuVisible(false);
                                }}

                                style={styles.resetBtn}
                            >
                                <Text style={styles.resetBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                                <Text style={styles.saveBtnText}>Save</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>





        </View>
    )
}

export default FirstScreen

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalBox: {
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 20,
        width: '100%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 15,
        color: colors.light_brown,
        fontFamily: 'Inter-Bold'
    },
    previewBox: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 15,
        marginBottom: 20,
        alignItems: 'center',
        borderRadius: 8,
        backgroundColor: '#f9f9f9',
    },
    sliderLabel: {
        marginTop: 15,
        marginBottom: 8,
        color: '#000',
        fontSize: 16,
        fontFamily: 'Inter-Medium',
    },
    dropdown: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        marginBottom: 10,
    },
    dropdownItem: {
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    textStyleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginVertical: 10,
    },
    textStyleButton: {
        paddingVertical: 8, // Increased padding for better touch area
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 6,
        backgroundColor: '#fff',
        flex: 0.3,
        alignItems: 'center', // Center horizontally
        justifyContent: 'center', // Center vertically
        minHeight: 40, // Fixed height for consistency
    },
    textStyleButtonActive: {
        backgroundColor: colors.light_brown,
        borderColor: colors.light_brown,
    },
    textStyleButtonText: {
        color: '#000',
        fontFamily: 'Inter-Regular',
        fontSize: 14,
        textAlign: 'center', // Center text horizontally
        includeFontPadding: false, // Remove extra font padding
        textAlignVertical: 'center', // Center text vertically
    },
    textStyleButtonTextActive: {
        color: '#fff',
        fontFamily: 'Inter-Bold',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 25,
    },
    resetBtn: {
        paddingVertical: 10,
        paddingHorizontal: 25,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#ccc',
        backgroundColor: '#f5f5f5',
    },
    resetBtnText: {
        color: '#666',
        fontFamily: 'Inter-Medium',
    },
    saveBtn: {
        backgroundColor: colors.Brown,
        paddingVertical: 10,
        paddingHorizontal: 25,
        borderRadius: 6,
    },
    saveBtnText: {
        color: '#fff',
        fontFamily: 'Inter-Medium',
    },
});