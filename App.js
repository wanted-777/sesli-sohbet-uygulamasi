import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  SafeAreaView, 
  Alert,
  StatusBar 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [inputName, setInputName] = useState('');
  const [currentScreen, setCurrentScreen] = useState('home'); // 'home' veya 'room'
  const [activeRoom, setActiveRoom] = useState(null);
  const [micOn, setMicOn] = useState(false);
  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState('');

  // 1. Oturumun Açık Kalması (Uygulama açıldığında kayıtlı kullanıcıyı kontrol et)
  useEffect(() => {
    checkUserSession();
  }, []);

  const checkUserSession = async () => {
    try {
      const savedUser = await AsyncStorage.getItem('@user_session');
      if (savedUser) {
        setUsername(savedUser);
        setIsLoggedIn(true);
      }
    } catch (error) {
      console.log('Oturum okunamadı:', error);
    }
  };

  const handleLogin = async () => {
    if (!inputName.trim()) {
      Alert.alert('Hata', 'Lütfen bir kullanıcı adı girin.');
      return;
    }
    try {
      await AsyncStorage.setItem('@user_session', inputName);
      setUsername(inputName);
      setIsLoggedIn(true);
    } catch (error) {
      console.log('Oturum kaydedilemedi:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('@user_session');
      setIsLoggedIn(false);
      setUsername('');
      setInputName('');
      setCurrentScreen('home');
    } catch (error) {
      console.log('Çıkış yapılırken hata oluştu:', error);
    }
  };

  // Odaya Giriş
  const joinRoom = (roomName) => {
    setActiveRoom({
      name: roomName,
      speakers: [username, 'Ahmet', 'Mehmet', null, null, null], // 6 kişilik sahne koltukları
      listeners: ['Zeynep', 'Can', 'Elif']
    });
    setCurrentScreen('room');
    setMessages([{ sender: 'Sistem', text: `${roomName} odasına hoş geldiniz!` }]);
  };

  // Mesaj Gönderme
  const sendMessage = () => {
    if (!chatText.trim()) return;
    setMessages([...messages, { sender: username, text: chatText }]);
    setChatText('');
  };

  // Giriş Ekranı
  if (!isLoggedIn) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>🎙️ Sesli Sohbet</Text>
          <Text style={styles.subtitle}>Devam etmek için kullanıcı adını gir</Text>
          <TextInput
            style={styles.input}
            placeholder="Kullanıcı Adı"
            placeholderTextColor="#888"
            value={inputName}
            onChangeText={setInputName}
          />
          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Giriş Yap</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Oda İçi Ekranı (Sesli Sohbet + 6 Kişilik Sahne)
  if (currentScreen === 'room') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.roomHeader}>
          <TouchableOpacity onPress={() => setCurrentScreen('home')}>
            <Text style={styles.backText}>⬅ Odadan Ayrıl</Text>
          </TouchableOpacity>
          <Text style={styles.roomTitle}>{activeRoom?.name}</Text>
          <TouchableOpacity onPress={handleLogout}>
            <Text style={styles.logoutText}>Çıkış</Text>
          </TouchableOpacity>
        </View>

        {/* 6 Kişilik Konuşmacı Koltukları (Sahne) */}
        <Text style={styles.sectionTitle}>Sahne (Konuşmacılar)</Text>
        <View style={styles.stageGrid}>
          {activeRoom?.speakers.map((speaker, index) => (
            <View key={index} style={[styles.seat, speaker === username && styles.mySeat]}>
              <Text style={styles.seatText}>
                {speaker ? speaker : `Koltuk ${index + 1}`}
              </Text>
              {speaker === username && (
                <Text style={styles.micStatus}>{micOn ? '🟢 Mikrofon Açık' : '🔴 Sessizde'}</Text>
              )}
            </View>
          ))}
        </View>

        {/* Mikrofon Kontrolü */}
        <TouchableOpacity 
          style={[styles.micButton, micOn ? styles.micOn : styles.micOff]} 
          onPress={() => setMicOn(!micOn)}
        >
          <Text style={styles.micButtonText}>
            {micOn ? '🎙️ Mikrofonu Kapat' : '🔇 Mikrofonu Aç'}
          </Text>
        </TouchableOpacity>

        {/* Canlı Sohbet Alanı */}
        <Text style={styles.sectionTitle}>Canlı Sohbet</Text>
        <ScrollView style={styles.chatContainer}>
          {messages.map((msg, index) => (
            <View key={index} style={styles.messageBox}>
              <Text style={styles.msgSender}>{msg.sender}: </Text>
              <Text style={styles.msgText}>{msg.text}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.chatInputContainer}>
          <TextInput
            style={styles.chatInput}
            placeholder="Mesaj yaz..."
            placeholderTextColor="#888"
            value={chatText}
            onChangeText={setChatText}
          />
          <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
            <Text style={styles.sendButtonText}>Gönder</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Ana Ekran (Oda Listesi)
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Hoş geldin, {username}!</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logoutText}>Oturumu Kapat</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Aktif Sesli Odalar</Text>
      <ScrollView contentContainerStyle={styles.roomList}>
        {['Genel Sohbet 💬', 'Oyun Ekibi 🎮', 'Müzik & Eğlence 🎶', 'Gecenin Konusu 🌙'].map((room, index) => (
          <TouchableOpacity key={index} style={styles.roomCard} onPress={() => joinRoom(room)}>
            <Text style={styles.roomCardText}>{room}</Text>
            <Text style={styles.roomCardSub}>Odaya Katıl ➡</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 16 },
  card: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 10 },
  subtitle: { fontSize: 14, color: '#aaa', marginBottom: 20 },
  input: { width: '100%', height: 50, backgroundColor: '#1e1e1e', color: '#fff', paddingHorizontal: 16, borderRadius: 8, marginBottom: 16, borderWidth: 1, borderColor: '#333' },
  button: { width: '100%', height: 50, backgroundColor: '#6200ee', justifyContent: 'center', alignItems: 'center', borderRadius: 8 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#222' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  logoutText: { color: '#ff5252', fontSize: 14, fontWeight: 'bold' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#bbb', marginBottom: 10, marginTop: 10 },
  roomList: { paddingBottom: 20 },
  roomCard: { backgroundColor: '#1e1e1e', padding: 16, borderRadius: 10, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  roomCardText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  roomCardSub: { color: '#bb86fc', fontSize: 14 },
  roomHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  backText: { color: '#bb86fc', fontSize: 14, fontWeight: 'bold' },
  roomTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  stageGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 10 },
  seat: { width: '31%', backgroundColor: '#1e1e1e', height: 70, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: '#333' },
  mySeat: { borderColor: '#03dac6', backgroundColor: '#1c2927' },
  seatText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  micStatus: { color: '#03dac6', fontSize: 10, marginTop: 4 },
  micButton: { padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 15 },
  micOn: { backgroundColor: '#03dac6' },
  micOff: { backgroundColor: '#cf6679' },
  micButtonText: { color: '#121212', fontWeight: 'bold', fontSize: 14 },
  chatContainer: { flex: 1, backgroundColor: '#181818', borderRadius: 8, padding: 10, marginBottom: 10 },
  messageBox: { flexDirection: 'row', marginBottom: 6 },
  msgSender: { color: '#bb86fc', fontWeight: 'bold', fontSize: 13 },
  msgText: { color: '#ddd', fontSize: 13 },
  chatInputContainer: { flexDirection: 'row', alignItems: 'center' },
  chatInput: { flex: 1, height: 45, backgroundColor: '#1e1e1e', color: '#fff', paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: '#333' },
  sendButton: { backgroundColor: '#6200ee', height: 45, paddingHorizontal: 16, justifyContent: 'center', alignItems: 'center', borderRadius: 8, marginLeft: 8 },
  sendButtonText: { color: '#fff', fontWeight: 'bold' }
});
    
