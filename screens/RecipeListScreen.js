import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  Image, 
  ActivityIndicator,
  ScrollView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';

const API_BASE_URL = 'http://192.168.18.127:5000/api';

export default function RecipeListScreen({ route, navigation }) {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All'); // 'All', 'Rumahan', 'UKM'

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_BASE_URL}/recipes`);
        setRecipes(res.data);
      } catch (err) {
        console.error('Error fetching recipes:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipes();
  }, []);

  // Listen to route params when they change
  useEffect(() => {
    if (route.params) {
      if (route.params.search !== undefined) {
        setSearchQuery(route.params.search);
      }
      if (route.params.category !== undefined) {
        setActiveFilter(route.params.category);
      }
    }
  }, [route.params]);

  const handleToggleMode = (mode) => {
    if (activeFilter === mode) {
      setActiveFilter('All');
    } else {
      setActiveFilter(mode);
    }
  };

  const getRecipeDifficulty = (recipe) => {
    const stepsCount = recipe.langkahMemasak?.length || 0;
    const duration = stepsCount * 10 + 10;
    let difficulty = 'Mudah';
    if (stepsCount > 6) difficulty = 'Sulit';
    else if (stepsCount > 3) difficulty = 'Sedang';
    return { duration, difficulty };
  };

  const filteredRecipes = recipes.filter((recipe) => {
    const matchesSearch = recipe.judul.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeFilter === 'All' || recipe.kategori === activeFilter;
    return matchesSearch && matchesCategory;
  });

  const renderRecipeItem = ({ item }) => {
    const { duration } = getRecipeDifficulty(item);
    return (
      <TouchableOpacity 
        style={styles.recipeCard}
        onPress={() => navigation.navigate('RecipeDetail', { id: item._id })}
      >
        <View style={styles.imageContainer}>
          <Image source={{ uri: item.gambar }} style={styles.recipeImage} />
          <View style={[
            styles.badge,
            item.kategori === 'UKM' ? styles.badgeUkm : styles.badgeRumahan
          ]}>
            <Text style={[
              styles.badgeText,
              item.kategori === 'UKM' ? styles.badgeTextUkm : styles.badgeTextRumahan
            ]}>
              {item.kategori === 'UKM' ? 'Ide Jualan' : 'Rumahan'}
            </Text>
          </View>
        </View>
        <View style={styles.recipeInfo}>
          <Text style={styles.recipeTitle} numberOfLines={1}>{item.judul}</Text>
          <View style={styles.recipeFooter}>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={13} color="#ecc94b" />
              <Text style={styles.ratingText}>4.8</Text>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="time-outline" size={12} color="#718096" style={{ marginRight: 2 }} />
              <Text style={styles.metaText}>{duration} Mnt</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Search & Filter Bar */}
      <View style={styles.headerBar}>
        <View style={styles.searchBarContainer}>
          <Ionicons name="search" size={20} color="#a0a0a0" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari resep masakan di sini, Ma..."
            placeholderTextColor="#a0a0a0"
            value={searchQuery}
            onChangeText={(text) => setSearchQuery(text)}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
              <Ionicons name="close-circle" size={18} color="#a0a0a0" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Mode Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[
              styles.tabButton, 
              activeFilter === 'Rumahan' ? styles.tabButtonActive : styles.tabButtonInactive
            ]}
            onPress={() => handleToggleMode('Rumahan')}
          >
            <Ionicons 
              name="home" 
              size={14} 
              color={activeFilter === 'Rumahan' ? '#ffffff' : '#9f3e07'} 
              style={{ marginRight: 6 }} 
            />
            <Text style={[
              styles.tabText, 
              activeFilter === 'Rumahan' ? styles.tabTextActive : styles.tabTextInactive
            ]}>
              Mode Rumahan
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.tabButton, 
              activeFilter === 'UKM' ? styles.tabButtonActive : styles.tabButtonInactive
            ]}
            onPress={() => handleToggleMode('UKM')}
          >
            <Ionicons 
              name="cart" 
              size={14} 
              color={activeFilter === 'UKM' ? '#ffffff' : '#9f3e07'} 
              style={{ marginRight: 6 }} 
            />
            <Text style={[
              styles.tabText, 
              activeFilter === 'UKM' ? styles.tabTextActive : styles.tabTextInactive
            ]}>
              Mode UKM
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Grid Content */}
      {loading ? (
        <ActivityIndicator color="#9f3e07" size="large" style={{ marginTop: 40 }} />
      ) : filteredRecipes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="search-outline" size={48} color="#cbd5e0" />
          <Text style={styles.emptyTitle}>Resep Tidak Ditemukan</Text>
          <Text style={styles.emptyText}>Maaf Ma, resep dengan kata kunci atau filter tersebut tidak dapat ditemukan di dapur kami.</Text>
        </View>
      ) : (
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 60 }} 
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.listContent, { flexDirection: 'row', flexWrap: 'wrap' }]}>
            {filteredRecipes.map((item) => (
              <React.Fragment key={item._id}>
                {renderRecipeItem({ item })}
              </React.Fragment>
            ))}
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
  headerBar: {
    padding: 16,
    backgroundColor: '#fff8f6',
    borderBottomWidth: 1,
    borderBottomColor: '#f3ded7',
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#dec0b5',
    height: 48,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#2d3748',
  },
  clearButton: {
    padding: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonActive: {
    backgroundColor: '#9f3e07',
  },
  tabButtonInactive: {
    backgroundColor: '#f3ded7',
  },
  tabText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  tabTextInactive: {
    color: '#9f3e07',
  },
  listContent: {
    padding: 10,
  },
  recipeCard: {
    width: '47%',
    margin: '1.5%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  imageContainer: {
    height: 110,
    position: 'relative',
    backgroundColor: '#f7fafc',
  },
  recipeImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeUkm: {
    backgroundColor: '#ffddba',
  },
  badgeRumahan: {
    backgroundColor: '#e8f5e9',
  },
  badgeText: {
    fontSize: 9,
    fontWeight: 'bold',
  },
  badgeTextUkm: {
    color: '#2b1700',
  },
  badgeTextRumahan: {
    color: '#2e7d32',
  },
  recipeInfo: {
    padding: 10,
    gap: 4,
  },
  recipeTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#2d3748',
  },
  recipeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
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
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 10,
    color: '#718096',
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
});
