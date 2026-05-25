import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  Image, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';

const API_BASE_URL = 'http://192.168.18.127:5000/api';

export default function BlogDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [blog, setBlog] = useState(null);
  const [allBlogs, setAllBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    const fetchBlogDetail = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_BASE_URL}/blogs/${id}`);
        setBlog(res.data);

        // Fetch other articles for recommendations
        const relatedRes = await axios.get(`${API_BASE_URL}/blogs`);
        setAllBlogs(relatedRes.data);
      } catch (err) {
        console.error('Error fetching blog detail:', err);
        Alert.alert('Error', 'Gagal memuat artikel. Artikel mungkin telah dihapus atau URL tidak valid.');
      } finally {
        setLoading(false);
      }
    };

    fetchBlogDetail();
  }, [id]);

  const getBlogCategory = (title) => {
    if (!title) return 'Edukasi';
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('usaha') || lowerTitle.includes('bisnis') || lowerTitle.includes('modal') || lowerTitle.includes('harga') || lowerTitle.includes('catering') || lowerTitle.includes('jualan')) {
      if (lowerTitle.includes('kue') || lowerTitle.includes('tradisional')) return 'Inspirasi UKM';
      return 'Bisnis Kuliner';
    }
    if (lowerTitle.includes('bumbu') || lowerTitle.includes('sayur') || lowerTitle.includes('alat') || lowerTitle.includes('simpan') || lowerTitle.includes('prep')) {
      return 'Tips Dapur';
    }
    return 'Resep Bisnis';
  };

  const handleShare = () => {
    Alert.alert('Sukses', 'Artikel disalin! Silakan bagikan ke WhatsApp atau media sosial Mama.');
  };

  const handleBookmarkToggle = () => {
    const nextBookmarkState = !isBookmarked;
    setIsBookmarked(nextBookmarkState);
    Alert.alert(
      'Info', 
      nextBookmarkState ? 'Artikel disimpan ke daftar bacaan Mama!' : 'Artikel dihapus dari simpanan Mama.'
    );
  };

  if (loading || !blog) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#9f3e07" size="large" />
      </View>
    );
  }

  const category = getBlogCategory(blog.judul);
  const relatedBlogs = allBlogs.filter((b) => b._id !== id).slice(0, 2);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ flexGrow: 1, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
      {/* Back to BlogList navigation */}
      <TouchableOpacity 
        style={styles.backRow}
        onPress={() => navigation.navigate('BlogList')}
      >
        <Ionicons name="arrow-back" size={16} color="#718096" />
        <Text style={styles.backText}>Kembali ke Ruang Baca</Text>
      </TouchableOpacity>

      {/* Main Card Content */}
      <View style={styles.articleCard}>
        {/* Category & Date */}
        <View style={styles.metaRow}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{category}</Text>
          </View>
          <Text style={styles.dateText}>
            {new Date(blog.tanggal).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })}
          </Text>
        </View>

        {/* Title */}
        <Text style={styles.title}>{blog.judul}</Text>

        {/* Author Row */}
        <View style={styles.authorRow}>
          <Image 
            source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC_PgT8CeHdyJRb1bsjSd-U9U2H4xbfWAk-twajcODvmNMYEKKbuL-c_Os2M9uyJXWluGiOXejjiGxgvsSLTs76KDNeXrH3ZFpApIMcWEuANgRdc5HnkKEfMOTcdCOqbtFhLchew16ayuIfsW6kd4yCHJ4KkGjAkqa6ioUCA3lOt7g_yUiBKt-f555LJGSvdvY8IpdINBxSam0l44yHE_6CqypKp-W1wPibclOpoW21Y7vVNVPGhVsSpMTrUAghZri_onjM9MNZwRRU' }} 
            style={styles.authorAvatar} 
          />
          <View>
            <Text style={styles.authorName}>{blog.penulis}</Text>
            <Text style={styles.authorRole}>Konsultan Dapur & UMKM</Text>
          </View>
        </View>

        {/* Featured Image */}
        <Image source={{ uri: blog.gambar }} style={styles.featuredImage} />

        {/* Content Body */}
        <Text style={styles.bodyText}>{blog.konten}</Text>

        {/* Share & Bookmark Actions */}
        <View style={styles.actionRow}>
          <View style={styles.buttonGroup}>
            <TouchableOpacity onPress={handleShare} style={styles.shareButton}>
              <Ionicons name="share-social-outline" size={14} color="#ffffff" style={{ marginRight: 6 }} />
              <Text style={styles.shareText}>Bagikan Artikel</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={handleBookmarkToggle} 
              style={[
                styles.bookmarkButton,
                isBookmarked ? styles.bookmarkButtonActive : styles.bookmarkButtonInactive
              ]}
            >
              <Ionicons 
                name={isBookmarked ? "bookmark" : "bookmark-outline"} 
                size={14} 
                color={isBookmarked ? "#ffffff" : "#9f3e07"} 
                style={{ marginRight: 6 }} 
              />
              <Text style={[
                styles.bookmarkText,
                isBookmarked ? styles.bookmarkTextActive : styles.bookmarkTextInactive
              ]}>
                {isBookmarked ? 'Tersimpan' : 'Simpan'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.viewsContainer}>
            <Ionicons name="eye-outline" size={14} color="#a0aec0" style={{ marginRight: 4 }} />
            <Text style={styles.viewsText}>1.2k pembaca</Text>
          </View>
        </View>
      </View>

      {/* Related Blogs Section */}
      {relatedBlogs.length > 0 && (
        <View style={styles.relatedSection}>
          <Text style={styles.relatedSectionTitle}>Artikel Terkait Lainnya</Text>
          <View style={styles.relatedGrid}>
            {relatedBlogs.map((rBlog) => (
              <TouchableOpacity 
                key={rBlog._id} 
                style={styles.relatedCard}
                onPress={() => navigation.push('BlogDetail', { id: rBlog._id })}
              >
                <Image source={{ uri: rBlog.gambar }} style={styles.relatedImage} />
                <View style={styles.relatedInfo}>
                  <Text style={styles.relatedCategory}>{getBlogCategory(rBlog.judul)}</Text>
                  <Text style={styles.relatedTitle} numberOfLines={2}>{rBlog.judul}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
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
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    marginBottom: 16,
  },
  backText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#718096',
    marginLeft: 6,
  },
  articleCard: {
    marginHorizontal: 16,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  categoryBadge: {
    backgroundColor: '#ffeae2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#9f3e07',
    textTransform: 'uppercase',
  },
  dateText: {
    fontSize: 11,
    color: '#a0aec0',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#9f3e07',
    lineHeight: 26,
    marginBottom: 16,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#f7fafc',
    paddingBottom: 16,
    marginBottom: 16,
  },
  authorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#cbd5e0',
  },
  authorName: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#2d3748',
  },
  authorRole: {
    fontSize: 11,
    color: '#a0aec0',
  },
  featuredImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    resizeMode: 'cover',
    marginBottom: 20,
  },
  bodyText: {
    fontSize: 14,
    color: '#4a5568',
    lineHeight: 22,
    marginBottom: 24,
  },
  actionRow: {
    borderTopWidth: 1,
    borderTopColor: '#f7fafc',
    paddingTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#875200',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  shareText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  bookmarkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  bookmarkButtonActive: {
    backgroundColor: '#9f3e07',
    borderColor: 'transparent',
  },
  bookmarkButtonInactive: {
    borderColor: '#9f3e07',
    backgroundColor: 'transparent',
  },
  bookmarkText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  bookmarkTextActive: {
    color: '#ffffff',
  },
  bookmarkTextInactive: {
    color: '#9f3e07',
  },
  viewsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewsText: {
    fontSize: 11,
    color: '#a0aec0',
    fontWeight: 'semibold',
  },
  relatedSection: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  relatedSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2d3748',
    marginBottom: 12,
  },
  relatedGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  relatedCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
  },
  relatedImage: {
    width: '100%',
    height: 100,
    resizeMode: 'cover',
  },
  relatedInfo: {
    padding: 10,
  },
  relatedCategory: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#9f3e07',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  relatedTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#2d3748',
    lineHeight: 16,
  },
});
