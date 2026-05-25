import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator, 
  Alert,
  SafeAreaView,
  Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';

const API_BASE_URL = 'http://192.168.18.127:5000/api';

const showAlert = (title, message) => {
  if (Platform.OS === 'web') {
    alert(`${title}: ${message}`);
  } else {
    Alert.alert(title, message);
  }
};

export default function RegisterScreen({ navigation }) {
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    password: '',
    confirmPassword: '',
    tujuanBelajar: 'Rumahan', // 'Rumahan' or 'UKM'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Hide the default react navigation header to render the custom AppBar
  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  useEffect(() => {
    const checkToken = async () => {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        navigation.replace('Dashboard');
      }
    };
    checkToken();
  }, []);

  const { nama, email, password, confirmPassword, tujuanBelajar } = formData;

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleGoalSelect = (goal) => {
    console.log("Goal Selected:", goal);
    setFormData({ ...formData, tujuanBelajar: goal });
  };

  const handleRegister = async () => {
    const namaTrimmed = formData.nama.trim();
    const emailTrimmed = formData.email.trim();
    const { password, confirmPassword, tujuanBelajar } = formData;

    if (!namaTrimmed) {
      showAlert('Error', 'Nama Lengkap wajib diisi!');
      return;
    }

    if (!emailTrimmed || !emailTrimmed.includes('@')) {
      showAlert('Error', "Format email tidak valid! Pastikan menggunakan tanda '@'.");
      return;
    }

    if (!password) {
      showAlert('Error', 'Kata Sandi wajib diisi!');
      return;
    }

    if (password.length < 6) {
      showAlert('Error', 'Kata Sandi terlalu pendek! Minimal harus 6 karakter.');
      return;
    }

    if (!confirmPassword) {
      showAlert('Error', 'Konfirmasi Kata Sandi wajib diisi!');
      return;
    }

    if (password !== confirmPassword) {
      showAlert('Error', 'Konfirmasi kata sandi tidak cocok.');
      return;
    }

    if (!tujuanBelajar) {
      showAlert('Error', 'Silakan pilih Tujuan Belajar terlebih dahulu (Rumahan / UKM).');
      return;
    }

    setLoading(true);

    console.log("Mengirim payload pendaftaran:", {
      nama: namaTrimmed,
      email: emailTrimmed,
      password,
      tujuanBelajar,
    });

    try {
      const res = await axios.post(`${API_BASE_URL}/auth/register`, {
        nama: namaTrimmed,
        email: emailTrimmed,
        password,
        tujuanBelajar,
      });

      await AsyncStorage.setItem('token', res.data.token);
      await AsyncStorage.setItem('user', JSON.stringify({
        _id: res.data._id,
        nama: res.data.nama,
        email: res.data.email,
        tujuanBelajar: res.data.tujuanBelajar,
      }));

      showAlert("Pendaftaran Berhasil", "Selamat bergabung di Dapur Mama!");
      navigation.replace("Dashboard");
    } catch (err) {
      console.log("Detail Penolakan Backend:", err.response?.data);
      const errorMsg = err.response && err.response.data && err.response.data.message
        ? err.response.data.message
        : 'Pendaftaran gagal. Silakan coba lagi.';
      showAlert('Pendaftaran Gagal', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* AppBar Header */}
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#9f3e07" />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Daftar Akun</Text>
        {/* Spacer to center the title */}
        <View style={{ width: 40 }} />
      </View>

      {/* Main Form Content */}
      <ScrollView contentContainerStyle={[styles.container, { flexGrow: 1, paddingBottom: 60 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.introContainer}>
          <Text style={styles.title}>Mulai Langkah Kulinermu</Text>
          <Text style={styles.subtitle}>
            Bergabunglah dengan komunitas perempuan hebat dan kuasai seni memasak dari rumah.
          </Text>
        </View>

        {/* Input Fields */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Nama Lengkap</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: Siti Aminah"
            placeholderTextColor="#a0a0a0"
            value={nama}
            onChangeText={(val) => handleInputChange('nama', val)}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="mama@email.com"
            placeholderTextColor="#a0a0a0"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={(val) => handleInputChange('email', val)}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Kata Sandi</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="••••••••"
              placeholderTextColor="#a0a0a0"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={(val) => handleInputChange('password', val)}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
              <Ionicons name={showPassword ? "eye-off" : "eye"} size={20} color="#9f3e07" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Konfirmasi Kata Sandi</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor="#a0a0a0"
            secureTextEntry={!showPassword}
            value={confirmPassword}
            onChangeText={(val) => handleInputChange('confirmPassword', val)}
          />
        </View>

        {/* Card Selection - Side by Side */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Tujuan Belajar</Text>
          <View style={styles.goalRow}>
            <TouchableOpacity 
              style={[
                styles.goalCard, 
                tujuanBelajar === 'Rumahan' ? styles.goalCardActive : styles.goalCardInactive
              ]}
              onPress={() => handleGoalSelect('Rumahan')}
              activeOpacity={0.8}
            >
              <View style={styles.goalCardHeader}>
                <Text style={[
                  styles.goalCardTitle,
                  { color: tujuanBelajar === 'Rumahan' ? '#9f3e07' : '#241915' }
                ]}>Masakan Rumahan</Text>
                {tujuanBelajar === 'Rumahan' && (
                  <Ionicons name="checkmark-circle" size={18} color="#9f3e07" />
                )}
              </View>
              <Text style={styles.goalCardDesc}>Sajian lezat untuk keluarga tercinta</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[
                styles.goalCard, 
                tujuanBelajar === 'UKM' ? styles.goalCardActive : styles.goalCardInactive
              ]}
              onPress={() => handleGoalSelect('UKM')}
              activeOpacity={0.8}
            >
              <View style={styles.goalCardHeader}>
                <Text style={[
                  styles.goalCardTitle,
                  { color: tujuanBelajar === 'UKM' ? '#9f3e07' : '#241915' }
                ]}>Usaha UKM</Text>
                {tujuanBelajar === 'UKM' && (
                  <Ionicons name="checkmark-circle" size={18} color="#9f3e07" />
                )}
              </View>
              <Text style={styles.goalCardDesc}>Mulai bisnis kuliner mandiri Anda</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Tip Card */}
        <View style={styles.tipCard}>
          <Ionicons name="bulb" size={22} color="#875200" style={{ marginRight: 8 }} />
          <Text style={styles.tipText}>
            <Text style={{ fontWeight: 'bold' }}>Tips Mama: </Text>
            Gunakan email aktif untuk menerima modul resep eksklusif dan panduan bisnis gratis setiap minggu!
          </Text>
        </View>

        {/* Register Pill Button */}
        <TouchableOpacity 
          style={styles.submitButton}
          onPress={handleRegister}
          disabled={loading}
          activeOpacity={0.7}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.submitText}>Daftar Sekarang</Text>
          )}
        </TouchableOpacity>

        {/* Footer Link */}
        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.linkContainer}>
          <Text style={styles.linkText}>Sudah punya akun? <Text style={styles.linkBold}>Masuk di sini</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff8f6',
    minHeight: '100%',
    overflow: 'auto',
  },
  appBar: {
    height: 64,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#dec0b5',
    shadowColor: '#241915',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  backButton: {
    padding: 8,
    width: 40,
    alignItems: 'center',
  },
  appBarTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#9f3e07',
    textAlign: 'center',
    flex: 1,
  },
  container: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 40,
  },
  introContainer: {
    alignItems: 'center',
    marginBottom: 28,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#9f3e07',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    color: '#57423a',
    textAlign: 'center',
    lineHeight: 18,
  },
  formGroup: {
    marginBottom: 20,
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#241915',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dec0b5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: '#241915',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dec0b5',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: '#241915',
  },
  eyeButton: {
    padding: 8,
  },
  goalRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 4,
  },
  goalCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    minHeight: 100,
    justifyContent: 'space-between',
  },
  goalCardActive: {
    borderWidth: 3,
    borderColor: '#9f3e07',
    backgroundColor: '#ffeae2',
  },
  goalCardInactive: {
    borderColor: '#dec0b5',
    backgroundColor: '#ffffff',
  },
  goalCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  goalCardTitle: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  goalCardDesc: {
    fontSize: 11,
    color: '#57423a',
    lineHeight: 15,
  },
  tipCard: {
    backgroundColor: '#ffeae2',
    borderColor: 'rgba(255, 181, 92, 0.2)',
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 8,
    marginBottom: 24,
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    color: '#875200',
    lineHeight: 18,
  },
  submitButton: {
    backgroundColor: '#9f3e07',
    borderRadius: 9999,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#9f3e07',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  submitText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  linkContainer: {
    marginTop: 24,
    alignItems: 'center',
  },
  linkText: {
    fontSize: 14,
    color: '#57423a',
  },
  linkBold: {
    color: '#9f3e07',
    fontWeight: 'bold',
  },
});
