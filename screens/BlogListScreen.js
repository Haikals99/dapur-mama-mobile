import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  FlatList, 
  Image, 
  ActivityIndicator,
  ScrollView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';

const API_BASE_URL = 'http://192.168.18.127:5000/api';

export default function BlogListScreen({ navigation }) {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_BASE_URL}/blogs`);
        setBlogs(res.data);
      } catch (err) {
        console.error('Error fetching blogs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  const getBlogCategory = (title) => {
    if (!title) return 'Edukasi';
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('usaha') || lowerTitle.includes('bisnis') || lowerTitle.includes('modal') || lowerTitle.includes('harga') || lowerTitle.includes('catering') || lowerTitle.includes('jualan')) {
      if (lowerTitle.includes('kue') || lowerTitle.includes('tradisional')) return 'Inspirasi UKM';
      return 'Tips Usaha';
    }
    if (lowerTitle.includes('bumbu') || lowerTitle.includes('sayur') || lowerTitle.includes('alat') || lowerTitle.includes('simpan') || lowerTitle.includes('prep')) {
      return 'Tips Dapur';
    }
    return 'Resep Bisnis';
  };

  const filteredBlogs = blogs.filter((blog) => {
    if (selectedCategory === 'Semua') return true;
    return getBlogCategory(blog.judul) === selectedCategory;
  });

  const renderBlogItem = ({ item }) => {
    const category = getBlogCategory(item.judul);
    return (
      <TouchableOpacity 
        style={styles.blogCard}
        onPress={() => navigation.navigate('BlogDetail', { id: item._id })}
      >
        <View style={styles.imageContainer}>
          <Image source={{ uri: item.gambar }} style={styles.blogImage} />
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{category}</Text>
          </View>
        </View>
        <View style={styles.blogInfo}>
          <Text style={styles.blogTitle} numberOfLines={2}>{item.judul}</Text>
          <Text style={styles.blogSnippet} numberOfLines={3}>{item.konten}</Text>
          <View style={styles.blogFooter}>
            <Text style={styles.blogAuthor}>{item.penulis}</Text>
            <Text style={styles.blogDate}>
              {new Date(item.tanggal).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              })}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header Info */}
      <View style={styles.headerSection}>
        <Text style={styles.pageTitle}>Ruang Baca Dapur Mama</Text>
        <Text style={styles.pageSubtitle}>
          Tips memasak rumahan dan panduan merintis usaha kuliner (UKM) khusus untuk Mama.
        </Text>
      </View>

      {/* Category Horizontal Filter */}
      <View style={{ height: 46, marginBottom: 12 }}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContent}
        >
          {['Semua', 'Tips Usaha', 'Tips Dapur', 'Inspirasi UKM', 'Resep Bisnis'].map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  styles.filterChip,
                  isActive ? styles.filterChipActive : styles.filterChipInactive
                ]}
              >
                <Text style={[
                  styles.filterText,
                  isActive ? styles.filterTextActive : styles.filterTextInactive
                ]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Blog List Content */}
      {loading ? (
        <ActivityIndicator color="#9f3e07" size="large" style={{ marginTop: 40 }} />
      ) : filteredBlogs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="book-outline" size={48} color="#cbd5e0" />
          <Text style={styles.emptyTitle}>Artikel Tidak Ditemukan</Text>
          <Text style={styles.emptyText}>Belum ada artikel edukasi yang dipublikasikan dalam kategori ini Ma.</Text>
        </View>
      ) : (
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 60 }} 
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.listContent}>
            {filteredBlogs.map((item) => (
              <React.Fragment key={item._id}>
                {renderBlogItem({ item })}
              </React.Fragment>
            ))}
            {/* Pagination UI */}
            <View style={styles.paginationRow}>
              <TouchableOpacity style={styles.pageNavBtn}>
                <Ionicons name="chevron-back" size={16} color="#718096" />
              </TouchableOpacity>
              <View style={styles.pageActiveNumber}>
                <Text style={styles.pageActiveText}>1</Text>
              </View>
              <TouchableOpacity style={styles.pageNavBtn}>
                <Ionicons name="chevron-forward" size={16} color="#718096" />
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff8f6',
    minHeight: '100%',
    overflow: 'auto',
  },
  headerSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    marginBottom: 16,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#9f3e07',
    marginBottom: 6,
  },
  pageSubtitle: {
    fontSize: 12,
    color: '#718096',
    lineHeight: 18,
  },
  filterContent: {
    paddingHorizontal: 20,
    gap: 8,
    alignItems: 'center',
  },
  filterChip: {
    paddingHorizontal: 16,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: '#9f3e07',
  },
  filterChipInactive: {
    backgroundColor: '#ffeae2',
  },
  filterText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  filterTextActive: {
    color: '#ffffff',
  },
  filterTextInactive: {
    color: '#9f3e07',
  },
  listContent: {
    padding: 16,
  },
  blogCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  imageContainer: {
    height: 160,
    width: '100%',
    position: 'relative',
    backgroundColor: '#f7fafc',
  },
  blogImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  badge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#ffddba',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#2b1700',
  },
  blogInfo: {
    padding: 16,
  },
  blogTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#9f3e07',
    lineHeight: 20,
    marginBottom: 8,
  },
  blogSnippet: {
    fontSize: 13,
    color: '#718096',
    lineHeight: 18,
    marginBottom: 16,
  },
  blogFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f7fafc',
  },
  blogAuthor: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4a5568',
  },
  blogDate: {
    fontSize: 11,
    color: '#a0aec0',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 40,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2d3748',
    marginTop: 12,
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 12,
    color: '#718096',
    textAlign: 'center',
    lineHeight: 18,
  },
  paginationRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    marginBottom: 20,
  },
  pageNavBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dec0b5',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  pageActiveNumber: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#9f3e07',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageActiveText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 13,
  },
});
