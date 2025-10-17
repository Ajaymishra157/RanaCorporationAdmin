import React from 'react';
import { View, StyleSheet } from 'react-native';
import ShimmerPlaceHolder from 'react-native-shimmer-placeholder';

const StaffVehicleShimmer = () => {
    return (
        <View style={styles.container}>
            {/* Left side shimmer (labels + values) */}
            <View style={{ flex: 1 }}>
                <View style={styles.row}>
                    <ShimmerPlaceHolder style={styles.label} />
                    <ShimmerPlaceHolder style={styles.value} />
                </View>

                <View style={styles.row}>
                    <ShimmerPlaceHolder style={styles.label} />
                    <ShimmerPlaceHolder style={styles.value} />
                </View>

                <View style={styles.row}>
                    <ShimmerPlaceHolder style={styles.label} />
                    <ShimmerPlaceHolder style={styles.value} />
                </View>
            </View>

            {/* Right side icon shimmer */}
            <ShimmerPlaceHolder style={styles.icon} />
        </View>
    );
};

export default StaffVehicleShimmer;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        padding: 10,
        marginHorizontal: 13,
        marginBottom: 7,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#ddd',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    row: {
        flexDirection: 'row',
        marginBottom: 6,
        alignItems: 'center',
    },
    label: {
        width: 100,
        height: 12,
        borderRadius: 3,
        marginRight: 10,
    },
    value: {
        flex: 1,
        height: 12,
        borderRadius: 3,
    },
    icon: {
        width: 35,
        height: 35,
        borderRadius: 18,
    },
});
