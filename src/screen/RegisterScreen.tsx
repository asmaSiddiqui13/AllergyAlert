import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import API from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isValidDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    return date instanceof Date && !isNaN(date.getTime()) && date < now;
  };

  const validateName = (name: string) => (name.trim() ? '' : 'Name is required');
  const validateDob = (dob: string) => {
    if (!dob.trim()) return 'Date of Birth is required';
    if (!isValidDate(dob)) return 'Enter a valid date in the past (YYYY-MM-DD)';
    return '';
  };
  const validateEmail = (email: string) => {
    if (!email.trim()) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email) ? '' : 'Enter a valid email';
  };
  const validatePhone = (phone: string) => {
    if (!phone.trim()) return 'Phone number is required';
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phone) ? '' : 'Enter valid 10-digit phone number';
  };
  const validateGender = (gender: string) => (gender ? '' : 'Please select gender');
  const validatePassword = (password: string) => {
    if (!password) return 'Password is required';
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+~`|}{[\]:;?><,./-=]).{8,}$/;
    return passwordRegex.test(password)
      ? ''
      : 'Must have 8+ chars, uppercase, lowercase, number & special char';
  };
  const validateConfirmPassword = (confirmPassword: string, password: string) => {
    if (!confirmPassword) return 'Confirm your password';
    return confirmPassword === password ? '' : 'Passwords do not match';
  };

  const handleRegister = async () => {
    const newErrors = {
      name: validateName(name),
      dob: validateDob(dob),
      email: validateEmail(email),
      phone: validatePhone(phone),
      gender: validateGender(gender),
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(confirmPassword, password),
    };
    setErrors(newErrors);

    const hasErrors = Object.values(newErrors).some(e => e);
    if (hasErrors) {
      return;
    }

    setIsLoading(true);
    setApiError('');

    try {
      const response = await API.post('/auth/register', {
        name,
        email,
        dob,
        password,
        phone,
        gender,
      });
      const userId = response.data.userId;
      if (!userId) return;
      await AsyncStorage.setItem('userId', userId);
      navigation.replace('Home', { userId });
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || 'Registration failed';
      setApiError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const onChangeDate = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const formattedDate = selectedDate.toISOString().split('T')[0];
      setDob(formattedDate);
      setErrors(prev => ({ ...prev, dob: '' }));
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header spacing */}
        <View style={{ height: 60 }} />

        {/* Name */}
        <Text style={styles.label}>Name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          style={styles.input}
          placeholder="Enter your name"
          placeholderTextColor="#9CA3AF"
        />
        {!!errors.name && <Text style={styles.error}>{errors.name}</Text>}

        {/* DOB */}
        <Text style={styles.label}>Date of Birth</Text>
        <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
          <Text style={{ color: dob ? '#000' : '#9CA3AF' }}>{dob || 'Select Date of Birth'}</Text>
        </TouchableOpacity>
        {showDatePicker && (
          <DateTimePicker
            value={dob ? new Date(dob) : new Date()}
            mode="date"
            maximumDate={new Date()}
            onChange={onChangeDate}
          />
        )}
        {!!errors.dob && <Text style={styles.error}>{errors.dob}</Text>}

        {/* Phone */}
        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          keyboardType="number-pad"
          maxLength={10}
          style={styles.input}
          placeholder="Enter phone number"
          placeholderTextColor="#9CA3AF"
        />
        {!!errors.phone && <Text style={styles.error}>{errors.phone}</Text>}

        {/* Gender */}
        <Text style={styles.label}>Gender</Text>
        <View style={styles.genderContainer}>
          {['Male', 'Female', 'Other'].map(g => (
            <TouchableOpacity
              key={g}
              onPress={() => setGender(g)}
              style={[
                styles.genderButton,
                gender === g && styles.genderButtonSelected,
              ]}
            >
              <Text>{g}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {!!errors.gender && <Text style={styles.error}>{errors.gender}</Text>}

        {/* Email */}
        <Text style={styles.label}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          style={styles.input}
          placeholder="Enter email"
          placeholderTextColor="#9CA3AF"
        />
        {!!errors.email && <Text style={styles.error}>{errors.email}</Text>}

        {/* Password */}
        <Text style={styles.label}>Create Password</Text>
        <View style={styles.passwordContainer}>
          <TextInput
            value={password}
            onChangeText={text => setPassword(text)}
            secureTextEntry={!showPassword}
            style={styles.passwordInput}
            placeholder="Enter password"
            placeholderTextColor="#9CA3AF"
          />
          <TouchableOpacity
            style={styles.eyeIconInside}
            onPress={() => setShowPassword(prev => !prev)}
          >
            <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={24} color="#7e22ce" />
          </TouchableOpacity>
        </View>
        {!!errors.password && <Text style={styles.error}>{errors.password}</Text>}

        {/* Confirm Password */}
        <Text style={styles.label}>Confirm Password</Text>
        <View style={styles.passwordContainer}>
          <TextInput
            value={confirmPassword}
            onChangeText={text => setConfirmPassword(text)}
            secureTextEntry={!showConfirmPassword}
            style={styles.passwordInput}
            placeholder="Confirm password"
            placeholderTextColor="#9CA3AF"
          />
          <TouchableOpacity
            style={styles.eyeIconInside}
            onPress={() => setShowConfirmPassword(prev => !prev)}
          >
            <Ionicons
              name={showConfirmPassword ? 'eye-off' : 'eye'}
              size={24}
              color="#7e22ce"
            />
          </TouchableOpacity>
        </View>
        {!!errors.confirmPassword && <Text style={styles.error}>{errors.confirmPassword}</Text>}

        {/* Register Button */}
        <TouchableOpacity
          style={[styles.registerButton, isLoading && styles.disabledButton]}
          onPress={handleRegister}
          disabled={isLoading}
        >
          <Text style={styles.registerButtonText}>
            {isLoading ? 'Registering...' : 'Register'}
          </Text>
        </TouchableOpacity>

        {/* API Error */}
        {!!apiError && <Text style={styles.error}>{apiError}</Text>}

        {/* Login Link */}
        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.registerLink}>
          <Text style={styles.registerText}>Already have an account? Login</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#ffe6f0',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7e22ce',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#000',
    backgroundColor: '#fff',
    marginBottom: 12,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  passwordInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 16,
    paddingRight: 50,
    fontSize: 16,
    color: '#000',
    backgroundColor: '#fff',
  },
  eyeIconInside: {
    position: 'absolute',
    right: 15,
    top: '50%',
    transform: [{ translateY: -12 }],
    padding: 5,
  },
  genderContainer: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  genderButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    marginRight: 10,
    backgroundColor: '#fff',
  },
  genderButtonSelected: {
    backgroundColor: '#d1d5db',
  },
  error: {
    color: '#ef4444',
    fontSize: 14,
    marginBottom: 12,
  },
  registerButton: {
    backgroundColor: '#a855f7',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  disabledButton: {
    backgroundColor: '#9ca3af',
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  registerLink: {
    marginTop: 20,
  },
  registerText: {
    color: '#7e22ce',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '600',
  },
});