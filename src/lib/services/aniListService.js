import { GraphQLClient } from 'graphql-request';

const ANILIST_API = 'https://graphql.anilist.co';

// GraphQL client
const client = new GraphQLClient(ANILIST_API);

// Sample anime data for demo
const sampleAnimeList = [
  {
    id: 1,
    title: 'Attack on Titan',
    coverImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx16498-C6FPmWm59CyP.jpg',
    score: 8.9,
    format: 'TV',
    episodes: 25,
    genres: ['Action', 'Drama', 'Fantasy']
  },
  {
    id: 2,
    title: 'Demon Slayer',
    coverImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx101922-PEn1CTc93blC.jpg',
    score: 8.5,
    format: 'TV',
    episodes: 26,
    genres: ['Action', 'Fantasy', 'Historical']
  },
  {
    id: 3,
    title: 'My Hero Academia',
    coverImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx21856-UD67nGp47PUr.jpg',
    score: 8.0,
    format: 'TV',
    episodes: 13,
    genres: ['Action', 'Comedy', 'Superhero']
  },
  {
    id: 4,
    title: 'Spy x Family',
    coverImage: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx140960-vN39AmOWrVB5.jpg',
    score: 8.7,
    format: 'TV',
    episodes: 12,
    genres: ['Action', 'Comedy']
  }
];

// Query to fetch user's anime list
const USER_ANIME_LIST_QUERY = `
  query ($username: String) {
    MediaListCollection(userName: $username, type: ANIME) {
      lists {
        name
        entries {
          media {
            id
            title {
              romaji
              english
            }
            coverImage {
              large
            }
            format
            episodes
            averageScore
            genres
          }
          score
          status
        }
      }
    }
  }
`;

// Fetch anime list from AniList
export async function fetchAnimeList(username = 'demouser') {
  try {
    // In a real app, this would call the AniList API
    // For demo, return sample data
    
    // Uncomment this to use real API:
    /*
    const data = await client.request(USER_ANIME_LIST_QUERY, { username });
    
    if (!data.MediaListCollection.lists.length) {
      return [];
    }
    
    const animeList = data.MediaListCollection.lists
      .flatMap(list => list.entries)
      .map(entry => ({
        id: entry.media.id,
        title: entry.media.title.english || entry.media.title.romaji,
        coverImage: entry.media.coverImage.large,
        score: entry.score || entry.media.averageScore / 10,
        format: entry.media.format,
        episodes: entry.media.episodes,
        genres: entry.media.genres,
        status: entry.status
      }));
    
    return animeList;
    */
    
    // Return sample data for demo
    return new Promise(resolve => {
      setTimeout(() => resolve(sampleAnimeList), 500);
    });
  } catch (error) {
    console.error('Error fetching anime list:', error);
    throw error;
  }
}

// Search anime by title
export async function searchAnime(query) {
  // In a real app, this would call the AniList API
  // For demo, filter sample data
  return sampleAnimeList.filter(anime => 
    anime.title.toLowerCase().includes(query.toLowerCase())
  );
}