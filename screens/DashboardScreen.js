import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Image, 
  ActivityIndicator,
  FlatList,
  Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import RecipeListScreen from './RecipeListScreen';
import BlogListScreen from './BlogListScreen';

const API_BASE_URL = 'http://192.168.18.127:5000/api';

export default function DashboardScreen({ navigation }) {
  const [recipes, setRecipes] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('Beranda');

  // Set header options dynamically
  useEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <TouchableOpacity onPress={handleLogoClick}>
          <Text style={styles.headerLogo}>Dapur Mama</Text>
        </TouchableOpacity>
      ),
      headerRight: () => (
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={20} color="#ffffff" />
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  useEffect(() => {
    const fetchData = async () => {
      const storedUser = await AsyncStorage.getItem('user');
      if (!storedUser) {
        navigation.replace('Login');
        return;
      }
      setUser(JSON.parse(storedUser));

      try {
        setLoading(true);
        const recipesRes = await axios.get(`${API_BASE_URL}/recipes`);
        setRecipes(recipesRes.data);

        const blogsRes = await axios.get(`${API_BASE_URL}/blogs`);
        setBlogs(blogsRes.data);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    const unsubscribe = navigation.addListener('focus', () => {
      fetchData();
    });

    return unsubscribe;
  }, [navigation]);

  const handleLogoClick = () => {
    setSearchQuery('');
    // Refresh / Reset scroll if needed
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    navigation.replace('Login');
  };

  const handleSearchSubmit = () => {
    navigation.navigate('RecipeList', { search: searchQuery });
  };

  const handleQuickFilter = (category) => {
    navigation.navigate('RecipeList', { category });
  };

  const getRecipeDifficulty = (recipe) => {
    const stepsCount = recipe.langkahMemasak?.length || 0;
    const duration = stepsCount * 10 + 10;
    let difficulty = 'Mudah';
    if (stepsCount > 6) difficulty = 'Sulit';
    else if (stepsCount > 3) difficulty = 'Sedang';
    return { duration, difficulty };
  };

  const latestRecipes = recipes.slice(0, 4);
  const featuredBlog = blogs[0] || null;
  const sideBlogs = blogs.slice(1, 4);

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

  const renderContent = () => {
    switch (activeTab) {
      case 'Resep':
        return <RecipeListScreen navigation={navigation} route={{ params: {} }} />;
      case 'Blog':
        return <BlogListScreen navigation={navigation} />;
      case 'Beranda':
      default:
        return (
          <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
            {/* Welcome Section / Profile Status */}
            {user && (
              <View style={styles.profileBadgeRow}>
                <Ionicons name="person-circle" size={24} color="#9f3e07" />
                <Text style={styles.profileText}>
                  Mama <Text style={{ fontWeight: 'bold' }}>{user.nama}</Text> ({user.tujuanBelajar === 'Rumahan' ? 'Rumahan' : 'UKM'})
                </Text>
              </View>
            )}

            {/* Hero Section */}
            <View style={styles.heroContainer}>
              <Text style={styles.heroTitle}>Mau masak apa hari ini, Ma?</Text>
              <Text style={styles.heroSubtitle}>
                Temukan inspirasi masakan harian yang lezat atau mulai rintis usaha kuliner Anda hari ini dengan panduan terbaik kami.
              </Text>

              <View style={styles.searchBarContainer}>
                <Ionicons name="search" size={20} color="#9f3e07" style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Cari resep: Rendang, Kue Sus, atau..."
                  placeholderTextColor="#a0a0a0"
                  value={searchQuery}
                  onChangeText={(val) => setSearchQuery(val)}
                  onSubmitEditing={handleSearchSubmit}
                />
                <TouchableOpacity onPress={handleSearchSubmit} style={styles.searchButton}>
                  <Text style={styles.searchButtonText}>Cari</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Quick Filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={styles.filterContent}>
              <TouchableOpacity onPress={() => navigation.navigate('RecipeList')} style={styles.filterChipActive}>
                <Ionicons name="flame" size={14} color="#ffffff" style={{ marginRight: 6 }} />
                <Text style={styles.filterChipTextActive}>Terpopuler</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => handleQuickFilter('Rumahan')} style={styles.filterChip}>
                <Ionicons name="restaurant-outline" size={14} color="#9f3e07" style={{ marginRight: 6 }} />
                <Text style={styles.filterChipText}>Menu Rumahan</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => handleQuickFilter('UKM')} style={styles.filterChip}>
                <Ionicons name="storefront-outline" size={14} color="#9f3e07" style={{ marginRight: 6 }} />
                <Text style={styles.filterChipText}>Ide Jualan UKM</Text>
              </TouchableOpacity>
            </ScrollView>

            {/* Latest Recipes Grid */}
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={styles.sectionTitle}>Katalog Resep Terbaru</Text>
                <Text style={styles.sectionSubtitle}>Dapatkan resep teruji langsung dari dapur kami.</Text>
              </View>
              <TouchableOpacity onPress={() => setActiveTab('Resep')} style={styles.seeAllButton}>
                <Text style={styles.seeAllText}>Lihat Semua</Text>
                <Ionicons name="arrow-forward" size={14} color="#9f3e07" />
              </TouchableOpacity>
            </View>

            {loading ? (
              <ActivityIndicator color="#9f3e07" size="large" style={{ marginVertical: 30 }} />
            ) : latestRecipes.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>Belum ada resep memasak tersedia.</Text>
              </View>
            ) : (
              <View style={styles.recipesGrid}>
                {latestRecipes.map((recipe) => {
                  const { duration, difficulty } = getRecipeDifficulty(recipe);
                  return (
                    <TouchableOpacity 
                      key={recipe._id} 
                      style={styles.recipeCard}
                      onPress={() => navigation.navigate('RecipeDetail', { id: recipe._id })}
                    >
                      <View style={styles.recipeImageContainer}>
                        <Image 
                          source={{ uri: recipe.gambar }} 
                          style={styles.recipeImage}
                          defaultSource={require('../assets/favicon.png')} // Fallback indicator
                        />
                        <View style={styles.categoryBadge}>
                          <Text style={styles.categoryBadgeText}>
                            {recipe.kategori === 'UKM' ? 'Ide Jualan' : 'Rumahan'}
                          </Text>
                        </View>
                        <TouchableOpacity 
                          style={styles.favButton}
                          onPress={() => Alert.alert('Sukses', 'Resep disimpan ke favorit Mama!')}
                        >
                          <Ionicons name="heart" size={16} color="#9f3e07" />
                        </TouchableOpacity>
                      </View>
                      <View style={styles.recipeDetails}>
                        <Text style={styles.recipeMeta}>
                          <Ionicons name="time-outline" size={11} color="#b7791f" /> {duration} Menit • {difficulty}
                        </Text>
                        <Text style={styles.recipeTitle} numberOfLines={2}>{recipe.judul}</Text>
                        <View style={styles.recipeFooter}>
                          <View style={styles.ratingContainer}>
                            <Ionicons name="star" size={13} color="#ecc94b" />
                            <Text style={styles.ratingText}>4.8</Text>
                          </View>
                          <Text style={styles.recipeAuthor}>Oleh Dapur Mama</Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* Pojok Literasi (Blog Section) */}
            <View style={styles.literacyHeader}>
              <Text style={styles.literacyMainTitle}>Tips & Inspirasi Kuliner</Text>
              <Text style={styles.literacySubTitle}>
                Pelajari teknik memasak profesional dan tips mengelola bisnis kuliner dari rumah.
              </Text>
            </View>

            {loading ? (
              <ActivityIndicator color="#9f3e07" size="large" style={{ marginVertical: 30 }} />
            ) : blogs.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>Belum ada tips & artikel edukasi.</Text>
              </View>
            ) : (
              <View style={styles.literacyContent}>
                {/* Featured Blog */}
                {featuredBlog && (
                  <TouchableOpacity 
                    style={styles.featuredCard}
                    onPress={() => navigation.navigate('BlogDetail', { id: featuredBlog._id })}
                  >
                    <Image source={{ uri: featuredBlog.gambar }} style={styles.featuredImage} />
                    <View style={styles.featuredOverlay} />
                    <View style={styles.featuredTextContainer}>
                      <View style={styles.featuredBadge}>
                        <Text style={styles.featuredBadgeText}>Bisnis Kuliner</Text>
                      </View>
                      <Text style={styles.featuredTitle} numberOfLines={2}>{featuredBlog.judul}</Text>
                      <View style={styles.featuredMetaRow}>
                        <Text style={styles.featuredMetaText}>
                          <Ionicons name="person-outline" size={10} color="#ffffff" /> Oleh {featuredBlog.penulis}
                        </Text>
                        <Text style={[styles.featuredMetaText, { marginLeft: 12 }]}>
                          <Ionicons name="calendar-outline" size={10} color="#ffffff" /> {new Date(featuredBlog.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                )}

                {/* Side Blogs */}
                <View style={styles.sideBlogsContainer}>
                  {sideBlogs.map((blog) => (
                    <TouchableOpacity 
                      key={blog._id} 
                      style={styles.sideBlogCard}
                      onPress={() => navigation.navigate('BlogDetail', { id: blog._id })}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={styles.sideBlogCategory}>{getBlogCategory(blog.judul)}</Text>
                        <Text style={styles.sideBlogTitle} numberOfLines={2}>{blog.judul}</Text>
                        <Text style={styles.sideBlogSnippet} numberOfLines={2}>{blog.konten}</Text>
                        <View style={styles.sideBlogFooter}>
                          <Text style={styles.sideBlogAuthor}>Penulis: {blog.penulis}</Text>
                          <Text style={styles.sideBlogDate}>
                            {new Date(blog.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* CTA Card */}
            <View style={styles.ctaCard}>
              <Text style={styles.ctaTitle}>Siap Jadi Pengusaha Kuliner Handal?</Text>
              <Text style={styles.ctaSubtitle}>
                Dapatkan akses ke materi eksklusif, mentoring bisnis, dan komunitas Mama se-Indonesia untuk mendukung perjalanan Anda.
              </Text>
              <TouchableOpacity 
                style={styles.ctaButton}
                onPress={() => setActiveTab('Resep')}
              >
                <Text style={styles.ctaButtonText}>Mulai Belajar Sekarang</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        );
    }
  };

  return (
    <View style={styles.container}>
      <View style={{ flex: 1, paddingBottom: 65 }}>
        {renderContent()}
      </View>

      {/* FAB */}
      {activeTab === 'Beranda' && (
        <TouchableOpacity 
          style={styles.fab}
          onPress={() => Alert.alert('Info', 'Fitur Bagikan Resep segera hadir untuk mewadahi kreasi lezat Mama!')}
        >
          <Ionicons name="add" size={30} color="#ffffff" />
        </TouchableOpacity>
      )}

      {/* Bottom Navigation Bar */}
      <View style={styles.bottomNavbar}>
        <TouchableOpacity 
          style={styles.navbarTab} 
          onPress={() => setActiveTab('Beranda')}
        >
          <Ionicons 
            name={activeTab === 'Beranda' ? "home" : "home-outline"} 
            size={20} 
            color={activeTab === 'Beranda' ? '#9f3e07' : '#718096'} 
          />
          <Text style={[
            styles.navbarText, 
            { color: activeTab === 'Beranda' ? '#9f3e07' : '#718096', fontWeight: activeTab === 'Beranda' ? 'bold' : 'normal' }
          ]}>Beranda</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navbarTab} 
          onPress={() => setActiveTab('Resep')}
        >
          <Ionicons 
            name={activeTab === 'Resep' ? "restaurant" : "restaurant-outline"} 
            size={20} 
            color={activeTab === 'Resep' ? '#9f3e07' : '#718096'} 
          />
          <Text style={[
            styles.navbarText, 
            { color: activeTab === 'Resep' ? '#9f3e07' : '#718096', fontWeight: activeTab === 'Resep' ? 'bold' : 'normal' }
          ]}>Resep Masakan</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.navbarTab} 
          onPress={() => setActiveTab('Blog')}
        >
          <Ionicons 
            name={activeTab === 'Blog' ? "book" : "book-outline"} 
            size={20} 
            color={activeTab === 'Blog' ? '#9f3e07' : '#718096'} 
          />
          <Text style={[
            styles.navbarText, 
            { color: activeTab === 'Blog' ? '#9f3e07' : '#718096', fontWeight: activeTab === 'Blog' ? 'bold' : 'normal' }
          ]}>Blog Edukasi</Text>
        </TouchableOpacity>
      </View>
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
  headerLogo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  logoutText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  profileBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffeae2',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 0,
    width: '100%',
    borderBottomWidth: 1,
    borderBottomColor: '#f3ded7',
  },
  profileText: {
    fontSize: 13,
    color: '#4a5568',
    marginLeft: 8,
  },
  heroContainer: {
    padding: 20,
    backgroundColor: '#ffdbcd',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2d3748',
    marginBottom: 8,
    lineHeight: 30,
  },
  heroSubtitle: {
    fontSize: 13,
    color: '#4a5568',
    lineHeight: 18,
    marginBottom: 20,
    opacity: 0.9,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#dec0b5',
    height: 48,
    paddingLeft: 12,
    overflow: 'hidden',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#2d3748',
  },
  searchButton: {
    backgroundColor: '#9f3e07',
    height: '100%',
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  filterRow: {
    marginVertical: 10,
  },
  filterContent: {
    paddingHorizontal: 20,
    gap: 10,
  },
  filterChipActive: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#9f3e07',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  filterChipTextActive: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dec0b5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  filterChipText: {
    color: '#2d3748',
    fontWeight: 'bold',
    fontSize: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2d3748',
  },
  sectionSubtitle: {
    fontSize: 11,
    color: '#718096',
    marginTop: 2,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAllText: {
    color: '#9f3e07',
    fontWeight: 'bold',
    fontSize: 13,
    marginRight: 4,
  },
  recipesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    justifyContent: 'space-between',
  },
  recipeCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  recipeImageContainer: {
    height: 120,
    width: '100%',
    position: 'relative',
    backgroundColor: '#f7fafc',
  },
  recipeImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  categoryBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(255, 181, 92, 0.95)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#2b1700',
  },
  favButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recipeDetails: {
    padding: 10,
  },
  recipeMeta: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#b7791f',
    marginBottom: 4,
  },
  recipeTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#2d3748',
    height: 36,
    lineHeight: 18,
  },
  recipeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f7fafc',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#4a5568',
    marginLeft: 3,
  },
  recipeAuthor: {
    fontSize: 9,
    color: '#a0aec0',
  },
  emptyCard: {
    marginHorizontal: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  emptyText: {
    color: '#718096',
    fontSize: 13,
  },
  literacyHeader: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 30,
    marginBottom: 20,
  },
  literacyMainTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2d3748',
  },
  literacySubTitle: {
    fontSize: 12,
    color: '#718096',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  literacyContent: {
    paddingHorizontal: 20,
  },
  featuredCard: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 16,
  },
  featuredImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  featuredOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  featuredTextContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  featuredBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#007eb1',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 8,
  },
  featuredBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#ffffff',
    textTransform: 'uppercase',
  },
  featuredTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    lineHeight: 22,
    marginBottom: 8,
  },
  featuredMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featuredMetaText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 10,
  },
  sideBlogsContainer: {
    gap: 12,
  },
  sideBlogCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 16,
    padding: 14,
  },
  sideBlogCategory: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#9f3e07',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  sideBlogTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2d3748',
    marginBottom: 4,
  },
  sideBlogSnippet: {
    fontSize: 12,
    color: '#718096',
    lineHeight: 16,
    marginBottom: 10,
  },
  sideBlogFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f7fafc',
  },
  sideBlogAuthor: {
    fontSize: 10,
    color: '#a0aec0',
  },
  sideBlogDate: {
    fontSize: 10,
    color: '#a0aec0',
  },
  ctaCard: {
    margin: 20,
    marginTop: 30,
    backgroundColor: '#9f3e07',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  ctaTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  ctaSubtitle: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  ctaButton: {
    backgroundColor: '#ffddba',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  ctaButtonText: {
    color: '#2b1700',
    fontWeight: 'bold',
    fontSize: 13,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#9f3e07',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  bottomNavbar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    height: 65,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'space-around',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  navbarTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  navbarText: {
    fontSize: 11,
    marginTop: 4,
  },
});
