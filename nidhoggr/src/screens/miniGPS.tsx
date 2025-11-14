/**
 * MiniGPS Component
 * 
 * A GPS tracking component that displays a map centered on the user's current location
 * with a rotatable arrow indicator showing the device's heading/orientation.
 * 
 * Features:
 * - Real-time GPS location tracking with high accuracy
 * - Device orientation tracking using magnetometer
 * - Auto-centering map that follows user position
 * - Custom arrow overlay that rotates based on device heading
 * - Disabled map interactions (scroll, zoom, rotate, pitch)
 * 
 * @component
 * @returns {JSX.Element} A full-screen view with MapView and orientation indicator
 * 
 * @example
 * ```tsx
 * <MiniGPS />
 * ```
 * 
 * @requires expo-location - For GPS position tracking
 * @requires expo-sensors - For magnetometer/heading data
 * @requires react-native-maps - For map display
 * 
 * @remarks
 * - Requests foreground location permissions on mount
 * - Updates magnetometer at 400ms intervals (2.5 times per second)
 * - Camera animates to user position with 1 meter distance interval
 * - Default fallback location is Paris (48.8566, 2.3522)
 */
import { useState, useEffect, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Modal,
    TextInput,
    Alert,
    ActivityIndicator,
    Image
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import Magnetometer from "expo-sensors/build/Magnetometer";

/**
 * 
 * @returns view
 */
export default function MiniGPS() {
    const mapRef = useRef(null);
    const [location, setLocation] = useState(null);
    const [heading, setHeading] = useState(0);

    /** Orientation du téléphone **/
    useEffect(() => {
        let subscription = Magnetometer.addListener((data) => {
            let angle = Math.atan2(data.y, data.x) * (180 / Math.PI);
            setHeading(angle);
        });

        Magnetometer.setUpdateInterval(400); // 2.5 fois par seconde
        return () => subscription && subscription.remove();
    }, []);

    /** Suivi GPS **/
    useEffect(() => {
        (async () => {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') return;

            await Location.watchPositionAsync(
                {
                    accuracy: Location.Accuracy.High,
                    distanceInterval: 1,
                },
                (loc) => {
                    setLocation(loc);

                    // On recadre la map sur l'utilisateur
                    mapRef.current?.animateCamera({
                        center: {
                            latitude: loc.coords.latitude,
                            longitude: loc.coords.longitude,
                        },
                        zoom: 17,
                        heading: loc.coords.heading || heading,
                    });
                }
            );
        })();
    }, [heading]);

    return (
        <View style={{ flex: 1 }}>
            <MapView
                ref={mapRef}
                style={{ flex: 1 }}
                showsUserLocation={false}
                scrollEnabled={false}
                pitchEnabled={false}
                rotateEnabled={false}
                zoomEnabled={false}
                initialRegion={{
                    latitude: location?.coords.latitude || 48.8566,
                    longitude: location?.coords.longitude || 2.3522,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                }}
            />

            {/* Curseur centré (flèche Apple Maps) */}
            <View
                style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: [{ translateX: -15 }, { translateY: -15 }],
                }}
            >
                <Image
                    source={require("../../ressources/arrow.png")}
                    style={{
                        width: 30,
                        height: 30,
                        transform: [{ rotate: `${heading}deg` }],
                    }}
                />
            </View>
            <View>
                <TouchableOpacity
                    style={{
                        position: 'absolute',
                        bottom: 70,
                        alignSelf: 'center',
                        backgroundColor: '#9EC54D',
                        padding: 20,
                        paddingHorizontal: 40,
                        borderRadius: 30,
                    }}
                >
                    <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>Placer un point</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
