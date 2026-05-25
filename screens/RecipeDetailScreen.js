import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  Image, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  ActivityIndicator, 
  Alert,
  Dimensions,
  Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';

const { width } = Dimensions.get('window');
const API_BASE_URL = 'http://192.168.18.127:5000/api';

export default function RecipeDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [newComment, setNewComment] = useState('');

  // Local comments state to make page interactive
  const [comments, setComments] = useState([
    {
      id: 1,
      nama: 'Siti Aminah',
      waktu: '2 jam yang lalu',
      konten: 'Resepnya mantap Ma! Tadi saya tambahkan sedikit terasi, rasanya jadi makin nendang. Terima kasih ilmunya!',
      initial: 'S'
    },
    {
      id: 2,
      nama: 'Ratna Sari',
      waktu: '5 jam yang lalu',
      konten: 'Ma, kalau pakai nasi merah apakah takaran kecapnya tetap sama?',
      initial: 'R',
      balasan: 'Halo Bu Ratna! Boleh tetap sama, tapi nasi merah cenderung lebih kering, jadi Mama sarankan tambah 1 sdm minyak lagi ya.'
    }
  ]);

  useEffect(() => {
    const fetchRecipe = async () => {
      const storedUser = await AsyncStorage.getItem('user');
      if (!storedUser) {
        navigation.replace('Login');
        return;
      }
      setUser(JSON.parse(storedUser));

      try {
        setLoading(true);
        const res = await axios.get(`${API_BASE_URL}/recipes/${id}`);
        setRecipe(res.data);
      } catch (err) {
        console.error('Error fetching recipe detail:', err);
        Alert.alert('Error', 'Gagal memuat resep. Pastikan resep yang Anda tuju tersedia.');
      } finally {
        setLoading(false);
      }
    };

    fetchRecipe();
  }, [id]);

  const toggleIngredient = (index) => {
    setCheckedIngredients({
      ...checkedIngredients,
      [index]: !checkedIngredients[index]
    });
  };

  const getYouTubeID = (url) => {
    if (!url || typeof url !== 'string') return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const handleCommentSubmit = () => {
    if (!newComment.trim()) return;
    const newCommentObj = {
      id: Date.now(),
      nama: user ? user.nama : 'Mama Anonim',
      waktu: 'Baru saja',
      konten: newComment,
      initial: user && user.nama ? user.nama.charAt(0).toUpperCase() : 'M'
    };
    setComments([newCommentObj, ...comments]);
    setNewComment('');
  };

  const getRecipeDifficulty = (recipe) => {
    const stepsCount = recipe.langkahMemasak?.length || 0;
    const duration = stepsCount * 10 + 10;
    let difficulty = 'Mudah';
    if (stepsCount > 6) difficulty = 'Sulit';
    else if (stepsCount > 3) difficulty = 'Sedang';
    return { duration, difficulty };
  };

  if (loading || !recipe) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#9f3e07" size="large" />
        <Text style={styles.loadingText}>Memuat panduan memasak...</Text>
      </View>
    );
  }

  // Fallback map
  if (recipe && !recipe.videoUrl && recipe.linkVideo) {
    recipe.videoUrl = recipe.linkVideo;
  }

  const { duration, difficulty } = getRecipeDifficulty(recipe);
  const videoId = getYouTubeID(recipe.videoUrl || recipe.video || recipe.link || recipe.linkVideo);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ flexGrow: 1, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
      {/* Recipe Image Card */}
      <View style={styles.imageCard}>
        <Image source={{ uri: recipe.gambar }} style={styles.image} />
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {recipe.kategori === 'UKM' ? 'Jualan UKM' : 'Rumahan'}
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.favButton}
          onPress={() => Alert.alert('Sukses', 'Resep disimpan ke favorit Mama!')}
        >
          <Ionicons name="heart" size={20} color="#9f3e07" />
        </TouchableOpacity>
      </View>

      {/* Header Info */}
      <View style={styles.infoSection}>
        <Text style={styles.title}>{recipe.judul}</Text>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={14} color="#9f3e07" />
            <Text style={styles.metaText}>{duration} Menit</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="restaurant-outline" size={14} color="#9f3e07" />
            <Text style={styles.metaText}>2 Porsi</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="bar-chart-outline" size={14} color="#9f3e07" />
            <Text style={styles.metaText}>{difficulty}</Text>
          </View>
        </View>
      </View>

      {/* Ingredients Checklist */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Bahan-bahan</Text>
        <View style={styles.ingredientsList}>
          {recipe.bahanBahan.map((bahan, index) => {
            const isChecked = checkedIngredients[index];
            return (
              <TouchableOpacity 
                key={index} 
                style={styles.checkboxRow}
                onPress={() => toggleIngredient(index)}
              >
                <View style={[
                  styles.checkbox,
                  isChecked && styles.checkboxChecked
                ]}>
                  {isChecked && <Ionicons name="checkmark" size={12} color="#9f3e07" />}
                </View>
                <Text style={[
                  styles.checkboxText,
                  isChecked && styles.checkboxTextChecked
                ]}>
                  {bahan}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <TouchableOpacity 
          style={styles.shopButton}
          onPress={() => Alert.alert('Sukses', 'Bahan-bahan berhasil ditambahkan ke daftar belanja Mama!')}
        >
          <Ionicons name="cart-outline" size={18} color="#9f3e07" style={{ marginRight: 6 }} />
          <Text style={styles.shopButtonText}>Tambah ke Daftar Belanja</Text>
        </TouchableOpacity>
      </View>

      {/* YouTube Video Section */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>
          <Ionicons name="play-circle-outline" size={18} color="#9f3e07" style={{ marginRight: 4 }} />
          Video Panduan Langsung
        </Text>
        
        {videoId ? (
          Platform.OS === 'web' ? (
            <View style={styles.videoPlayerContainer}>
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${videoId}`}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ border: 'none' }}
              />
            </View>
          ) : (
            <View style={styles.videoPlayerContainer}>
              <WebView
                style={styles.videoPlayer}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                source={{ uri: `https://www.youtube.com/embed/${videoId}` }}
              />
            </View>
          )
        ) : (
          <View style={styles.noVideoCard}>
            <Ionicons name="videocam-off-outline" size={36} color="#a0aec0" style={{ marginBottom: 8 }} />
            <Text style={styles.noVideoText}>Video tutorial belum tersedia untuk resep ini.</Text>
          </View>
        )}
        <View style={styles.videoTip}>
          <Text style={styles.videoTipText}>
            💡 <Text style={{ fontWeight: 'bold' }}>Saran Menonton:</Text> Tonton video panduan sembari mencocokkan teks tahapan langkah kerja di bawah!
          </Text>
        </View>
      </View>

      {/* Steps List */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>
          <Ionicons name="book-outline" size={18} color="#9f3e07" style={{ marginRight: 4 }} />
          Cara Memasak
        </Text>
        <View style={styles.stepsContainer}>
          {recipe.langkahMemasak.map((langkah, index) => {
            const stepNum = index + 1;
            return (
              <View key={index} style={styles.stepRow}>
                <View style={styles.stepNumberBadge}>
                  <Text style={styles.stepNumberText}>{stepNum}</Text>
                </View>
                <View style={styles.stepTextContainer}>
                  <Text style={styles.stepTitle}>Langkah {stepNum}</Text>
                  <Text style={styles.stepDesc}>{langkah}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Tips Mama Card */}
      <View style={styles.tipsCard}>
        <Ionicons name="bulb" size={32} color="#2b1700" style={{ marginRight: 12 }} />
        <View style={{ flex: 1 }}>
          <Text style={styles.tipsTitle}>Tips Mama</Text>
          <Text style={styles.tipsText}>
            {recipe.kategori === 'UKM'
              ? 'Apabila Mama ingin menjual menu ini, pastikan untuk menghitung HPP dengan benar. Gunakan kemasan kedap udara dan label menarik agar produk terlihat profesional di mata pembeli!'
              : 'Gunakan bahan rempah segar agar cita rasa masakan harian keluarga lebih gurih alami. Sisa masakan bisa disimpan di wadah rapat dan ditaruh dalam chiller.'}
          </Text>
        </View>
      </View>

      {/* Comments Section */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Komentar & Pertanyaan</Text>

        {/* Comment Form */}
        <View style={styles.commentForm}>
          <TextInput
            style={styles.commentInput}
            placeholder="Tuliskan pengalaman memasakmu..."
            placeholderTextColor="#a0a0a0"
            multiline
            numberOfLines={4}
            value={newComment}
            onChangeText={(val) => setNewComment(val)}
          />
          <View style={styles.commentSubmitRow}>
            <TouchableOpacity onPress={handleCommentSubmit} style={styles.commentSubmitButton}>
              <Text style={styles.commentSubmitText}>Kirim</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Comment List */}
        <View style={styles.commentList}>
          {comments.map((comment) => (
            <View key={comment.id} style={styles.commentRow}>
              <View style={styles.commentAvatar}>
                <Text style={styles.commentAvatarText}>{comment.initial}</Text>
              </View>
              <View style={styles.commentBody}>
                <View style={styles.commentMetaRow}>
                  <Text style={styles.commentAuthor}>{comment.nama}</Text>
                  <Text style={styles.commentTime}>{comment.waktu}</Text>
                </View>
                <Text style={styles.commentText}>{comment.konten}</Text>
                {comment.balasan && (
                  <View style={styles.replyBox}>
                    <Text style={styles.replyTitle}>Balasan Mama:</Text>
                    <Text style={styles.replyText}>{comment.balasan}</Text>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff8f6',
    minHeight: '100%',
    overflow: 'auto',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff8f6',
  },
  loadingText: {
    marginTop: 10,
    color: '#9f3e07',
    fontSize: 14,
  },
  imageCard: {
    width: '100%',
    height: 280,
    position: 'relative',
    backgroundColor: '#cbd5e0',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  badge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: '#ffb55c',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#2b1700',
  },
  favButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  infoSection: {
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2d3748',
    lineHeight: 28,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4a5568',
    marginLeft: 4,
  },
  sectionCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2d3748',
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  ingredientsList: {
    gap: 12,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#9f3e07',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: '#ffeae2',
  },
  checkboxText: {
    fontSize: 14,
    color: '#4a5568',
    flex: 1,
  },
  checkboxTextChecked: {
    textDecorationLine: 'line-through',
    color: '#a0aec0',
    opacity: 0.6,
  },
  shopButton: {
    marginTop: 20,
    width: '100%',
    height: 46,
    borderWidth: 2,
    borderColor: '#9f3e07',
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shopButtonText: {
    color: '#9f3e07',
    fontWeight: 'bold',
    fontSize: 13,
  },
  videoPlayerContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#f7fafc',
    marginBottom: 12,
  },
  videoPlayer: {
    flex: 1,
  },
  noVideoCard: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 12,
    backgroundColor: '#edf2f7',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    marginBottom: 12,
  },
  noVideoText: {
    fontSize: 12,
    color: '#4a5568',
    fontWeight: 'medium',
    textAlign: 'center',
  },
  videoTip: {
    backgroundColor: '#f7fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 12,
  },
  videoTipText: {
    fontSize: 11,
    color: '#4a5568',
    lineHeight: 16,
  },
  stepsContainer: {
    gap: 16,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepNumberBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#9f3e07',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  stepNumberText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stepTextContainer: {
    flex: 1,
    gap: 2,
  },
  stepTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#2d3748',
  },
  stepDesc: {
    fontSize: 13,
    color: '#718096',
    lineHeight: 18,
  },
  tipsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#ffddba',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2b1700',
    marginBottom: 4,
  },
  tipsText: {
    fontSize: 13,
    color: '#673d00',
    lineHeight: 18,
    opacity: 0.9,
  },
  commentForm: {
    backgroundColor: '#f7fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e0',
    padding: 12,
    marginBottom: 20,
  },
  commentInput: {
    fontSize: 13,
    color: '#2d3748',
    minHeight: 60,
    textAlignVertical: 'top',
    padding: 0,
  },
  commentSubmitRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  commentSubmitButton: {
    backgroundColor: '#9f3e07',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  commentSubmitText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  commentList: {
    gap: 16,
  },
  commentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#f7fafc',
    paddingBottom: 16,
  },
  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ffdbcd',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  commentAvatarText: {
    color: '#9f3e07',
    fontWeight: 'bold',
    fontSize: 14,
  },
  commentBody: {
    flex: 1,
  },
  commentMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  commentAuthor: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#2d3748',
  },
  commentTime: {
    fontSize: 10,
    color: '#a0aec0',
    marginLeft: 8,
  },
  commentText: {
    fontSize: 13,
    color: '#4a5568',
    lineHeight: 18,
  },
  replyBox: {
    marginTop: 10,
    backgroundColor: '#fff8f6',
    borderLeftWidth: 4,
    borderLeftColor: '#9f3e07',
    padding: 10,
    borderRadius: 6,
  },
  replyTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#9f3e07',
    marginBottom: 2,
  },
  replyText: {
    fontSize: 12,
    color: '#4a5568',
    lineHeight: 16,
  },
});
