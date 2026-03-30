/**
 * Strict TypeScript models for Cat API
 * No 'any' types - complete type safety
 */

export interface CatImage {
  id: string;
  url: string;
  width: number;
  height: number;
  mime_type?: string;
  breeds?: Breed[];
  categories?: Category[];
  favourite?: FavouriteResponse;
  breed_ids?: string;
}

export interface Breed {
  id: string;
  name: string;
  temperament?: string;
  origin?: string;
  country_codes?: string;
  country_code?: string;
  weight?: {
    imperial: string;
    metric: string;
  };
  height?: {
    imperial: string;
    metric: string;
  };
  life_span?: string;
  wikipedia_url?: string;
  reference_image_id?: string;
  description?: string;
  adaptability?: number;
  affection_level?: number;
  child_friendly?: number;
  dog_friendly?: number;
  energy_level?: number;
  grooming?: number;
  health_issues?: number;
  intelligence?: number;
  shedding_level?: number;
  social_needs?: number;
  stranger_friendly?: number;
  vocalisation?: number;
  experimental?: number;
  hairless?: number;
  natural?: number;
  rare?: number;
  rex?: number;
  short_legs?: number;
  suppressed_tail?: number;
  hypoallergenic?: number;
}

export interface Category {
  id: number;
  name: string;
}

export interface VoteRequest {
  image_id: string;
  sub_id?: string;
  value: 0 | 1;  // 0 = dislike, 1 = like (API uses 0 and 1)
}

export interface VoteResponse {
  id: number;
  image_id: string;
  sub_id: string;
  created_at: string;
  value: 0 | 1;
  country_code?: string;
}

export interface FavouriteRequest {
  image_id: string;
  sub_id?: string;
}

export interface FavouriteResponse {
  id: number;
  user_id: string;
  image_id: string;
  sub_id: string;
  created_at: string;
}

export interface Fact {
  id: string;
  text: string;
  type?: string;
  user?: {
    _id?: string;
    name?: string;
  };
  upvotes?: number;
  downvotes?: number;
  createdAt?: string;
}

export interface ApiResponse<T> {
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
  };
}

// User state models
export interface UserStats {
  totalVotes: number;
  totalFavorites: number;
  breedsExplored: number;
  categoriesExplored: number;
  userPoints: number;
  votingBreakdown: {
    likes: number;
    dislikes: number;
  };
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: Date;
  progress?: number;
  maxProgress?: number;
}

export interface VotingHistory {
  imageId: string;
  imageUrl: string;
  vote: 0 | 1;
  timestamp: Date;
  breeds?: string[];
}

export interface FavouriteWithMetadata {
  id: number;
  image: CatImage;
  addedAt: Date;
  collections?: string[];
  notes?: string;
}
