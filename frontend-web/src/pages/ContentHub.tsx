import { useState, useEffect, type ReactElement } from 'react';
import { Box, Grid, Paper, Typography, Button, Chip, InputAdornment, TextField, Tabs, Tab, Card, CardContent, CardMedia, Select, MenuItem, FormControl, InputLabel, Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress, Alert, useMediaQuery, useTheme } from '@mui/material';
import { Search, BookOpen, Lightbulb, ExternalLink, Sparkles, RefreshCw, TrendingUp } from 'lucide-react';
import axios from 'axios';
import { analyzeNews, generateGDTopics, explainTopic, generateKeyPoints } from '../services/ai';

const NEWS_API_KEY = '6376163a8aea44618e5a0ed725aec3b1';

const categories = ['All', 'Business', 'Technology', 'Politics', 'Health', 'Science'];
const dateFilters = ['Today', 'This Week', 'This Month'];

const categoryColors: Record<string, string> = {
    'Business': '#f59e0b',
    'Technology': '#3b82f6',
    'Politics': '#ef4444',
    'Health': '#10b981',
    'Science': '#8b5cf6',
    'Current Affairs': '#6366f1'
};

interface Article {
    title: string;
    description: string;
    url: string;
    urlToImage: string;
    source: { name: string };
    publishedAt: string;
    content?: string;
    category?: string;
}

interface ArticleWithInsights extends Article {
    keyPoints?: string;
    isAnalyzing?: boolean;
    gdRelevance?: string;
}

interface GDTopic {
    topic: string;
    context: string;
    explanation?: string;
    keyPoints?: string;
    isLoading?: boolean;
}

const ContentHub = () => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const isTablet = useMediaQuery(theme.breakpoints.down('md'));

    const [query, setQuery] = useState('');
    const [articles, setArticles] = useState<ArticleWithInsights[]>([]);
    const [gdTopics, setGdTopics] = useState<GDTopic[]>([]);
    const [selectedTab, setSelectedTab] = useState(0);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [dateFilter, setDateFilter] = useState('This Week');
    const [loading, setLoading] = useState(false);
    const [topicsLoading, setTopicsLoading] = useState(false);
    const [selectedTopic, setSelectedTopic] = useState<GDTopic | null>(null);
    const [showTopicDialog, setShowTopicDialog] = useState(false);
    const [selectedArticle, setSelectedArticle] = useState<ArticleWithInsights | null>(null);
    const [showArticleDialog, setShowArticleDialog] = useState(false);

    const parseMarkdown = (text: string): ReactElement[] => {
        if (!text) return [];

        const lines = text.split('\n');
        const elements: ReactElement[] = [];

        lines.forEach((line, index) => {
            let formattedLine = line.replace(/\*\*(.*?)\*\*/g, '$1');

            if (formattedLine.trim().startsWith('•') || formattedLine.trim().startsWith('-') || formattedLine.trim().startsWith('*')) {
                formattedLine = formattedLine.replace(/^[•\-\*]\s*/, '');
                elements.push(
                    <Box key={index} sx={{ display: 'flex', gap: 1, mb: 1 }}>
                        <Typography sx={{ color: '#16a34a', fontWeight: 'bold' }}>•</Typography>
                        <Typography variant="body2" sx={{ color: '#1a1a1a', lineHeight: 1.8, fontSize: '0.95rem' }}>
                            {formattedLine}
                        </Typography>
                    </Box>
                );
            } else if (formattedLine.trim().match(/^\d+\./)) {
                elements.push(
                    <Typography key={index} variant="body2" sx={{ color: '#1a1a1a', lineHeight: 1.8, fontSize: '0.95rem', mb: 1 }}>
                        {formattedLine}
                    </Typography>
                );
            } else if (formattedLine.trim()) {
                elements.push(
                    <Typography key={index} variant="body2" sx={{ color: '#1a1a1a', lineHeight: 1.8, fontSize: '0.95rem', mb: 1.5 }}>
                        {formattedLine}
                    </Typography>
                );
            }
        });

        return elements;
    };

    const detectCategory = (article: Article): string => {
        const text = `${article.title} ${article.description}`.toLowerCase();
        if (text.includes('tech') || text.includes('ai') || text.includes('software') || text.includes('digital')) return 'Technology';
        if (text.includes('business') || text.includes('economy') || text.includes('market') || text.includes('finance')) return 'Business';
        if (text.includes('health') || text.includes('medical') || text.includes('disease') || text.includes('hospital')) return 'Health';
        if (text.includes('politics') || text.includes('government') || text.includes('election') || text.includes('policy')) return 'Politics';
        if (text.includes('science') || text.includes('research') || text.includes('study') || text.includes('discovery')) return 'Science';
        return 'Current Affairs';
    };

    const detectGDRelevance = (article: Article): string => {
        const text = `${article.title} ${article.description}`.toLowerCase();
        if (text.includes('debate') || text.includes('controversy') || text.includes('impact')) return 'High';
        if (text.includes('trend') || text.includes('change') || text.includes('future')) return 'Medium';
        return 'Low';
    };

    const searchNews = async (searchQuery?: string, category?: string) => {
        setLoading(true);
        try {
            const categoryParam = category && category !== 'All' ? `&category=${category.toLowerCase()}` : '';
            const queryParam = searchQuery || query || 'current affairs technology business';

            const now = new Date();
            let fromDate = new Date();
            if (dateFilter === 'Today') {
                fromDate.setDate(now.getDate() - 1);
            } else if (dateFilter === 'This Week') {
                fromDate.setDate(now.getDate() - 7);
            } else {
                fromDate.setDate(now.getDate() - 30);
            }

            const response = await axios.get(
                `https://newsapi.org/v2/everything?q=${queryParam}${categoryParam}&from=${fromDate.toISOString()}&sortBy=publishedAt&language=en&pageSize=12&apiKey=${NEWS_API_KEY}`
            );

            if (response.data.articles) {
                const enrichedArticles = response.data.articles.map((article: Article) => ({
                    ...article,
                    keyPoints: undefined,
                    isAnalyzing: false,
                    category: detectCategory(article),
                    gdRelevance: detectGDRelevance(article)
                }));
                setArticles(enrichedArticles);
            }
        } catch (error) {
            console.error('Error fetching news:', error);
        } finally {
            setLoading(false);
        }
    };

    const extractKeyPoints = async (index: number) => {
        const article = articles[index];
        if (!article.description && !article.content) {
            alert('No content available to analyze');
            return;
        }

        setSelectedArticle({ ...article, isAnalyzing: true });
        setShowArticleDialog(true);

        try {
            const content = article.content || article.description || '';
            const keyPoints = await analyzeNews(content);

            const updatedArticle = {
                ...article,
                keyPoints: keyPoints || 'Unable to extract key points.',
                isAnalyzing: false
            };

            setArticles(prev => prev.map((a, i) => i === index ? updatedArticle : a));
            setSelectedArticle(updatedArticle);
        } catch (error) {
            console.error('Error extracting key points:', error);
            const errorArticle = {
                ...article,
                keyPoints: 'Error extracting key points. Please try again.',
                isAnalyzing: false
            };
            setArticles(prev => prev.map((a, i) => i === index ? errorArticle : a));
            setSelectedArticle(errorArticle);
        }
    };

    const loadGDTopics = async () => {
        setTopicsLoading(true);
        setGdTopics([]);

        try {
            const topics = await generateGDTopics();
            if (topics && topics.length > 0) {
                setGdTopics(topics);
            } else {
                setGdTopics([
                    { topic: 'Impact of AI on Employment', context: 'Exploring how artificial intelligence is reshaping the job market and creating new opportunities' },
                    { topic: 'Climate Change and Global Policy', context: 'Analyzing international efforts to combat climate change and sustainable development' },
                    { topic: 'Digital Privacy vs Security', context: 'Balancing personal privacy rights with national security needs in the digital age' }
                ]);
            }
        } catch (error) {
            console.error('Error loading topics:', error);
            setGdTopics([
                { topic: 'Impact of AI on Employment', context: 'Exploring how artificial intelligence is reshaping the job market' },
                { topic: 'Climate Change and Global Policy', context: 'Analyzing international efforts to combat climate change' }
            ]);
        } finally {
            setTopicsLoading(false);
        }
    };

    const handleUnderstandTopic = async (topic: GDTopic) => {
        setSelectedTopic({ ...topic, isLoading: true });
        setShowTopicDialog(true);

        const [explanation, keyPoints] = await Promise.all([
            explainTopic(topic.topic),
            generateKeyPoints(topic.topic)
        ]);

        setSelectedTopic({
            ...topic,
            explanation: explanation || 'Unable to generate explanation.',
            keyPoints: keyPoints || 'Unable to generate key points.',
            isLoading: false
        });
    };

    useEffect(() => {
        searchNews('group discussion current affairs technology business policy');
        loadGDTopics();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (selectedTab === 0) {
            searchNews(query, selectedCategory);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedCategory, dateFilter]);

    return (
        <Box sx={{ px: { xs: 2, md: 0 } }}>
            <Box sx={{ mb: { xs: 3, md: 4 } }}>
                <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ color: '#1a1a1a', fontSize: { xs: '1.75rem', md: '2.125rem' } }}>
                    Knowledge Hub 📚
                </Typography>
                <Typography color="text.secondary" sx={{ fontSize: { xs: '0.9rem', md: '1rem' } }}>
                    Stay updated with GD-relevant news and AI-generated topics
                </Typography>
            </Box>

            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: { xs: 2, md: 3 } }}>
                <Tabs
                    value={selectedTab}
                    onChange={(_, v) => setSelectedTab(v)}
                    variant={isMobile ? "scrollable" : "standard"}
                    scrollButtons="auto"
                    allowScrollButtonsMobile
                >
                    <Tab label="Latest News" sx={{ fontWeight: 600, fontSize: { xs: '0.85rem', md: '0.95rem' }, minWidth: { xs: 'auto', md: 160 } }} />
                    <Tab label={isMobile ? "AI Topics" : "AI-Generated GD Topics"} sx={{ fontWeight: 600, fontSize: { xs: '0.85rem', md: '0.95rem' }, minWidth: { xs: 'auto', md: 160 } }} />
                    <Tab label={isMobile ? "Search" : "Topic Search"} sx={{ fontWeight: 600, fontSize: { xs: '0.85rem', md: '0.95rem' }, minWidth: { xs: 'auto', md: 160 } }} />
                </Tabs>
            </Box>

            {selectedTab === 0 && (
                <>
                    <Paper elevation={0} sx={{ p: { xs: 1.5, md: 2 }, mb: { xs: 2, md: 3 }, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                        <Grid container spacing={{ xs: 1, md: 2 }} alignItems="center">
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    placeholder="Search news..."
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && searchNews()}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Search size={20} color="gray" />
                                            </InputAdornment>
                                        ),
                                    }}
                                    size="small"
                                />
                            </Grid>
                            <Grid item xs={6} md={2}>
                                <FormControl fullWidth size="small">
                                    <InputLabel sx={{ fontSize: { xs: '0.85rem', md: '1rem' } }}>Category</InputLabel>
                                    <Select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} label="Category">
                                        {categories.map(cat => <MenuItem key={cat} value={cat}>{cat}</MenuItem>)}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={6} md={2}>
                                <FormControl fullWidth size="small">
                                    <InputLabel sx={{ fontSize: { xs: '0.85rem', md: '1rem' } }}>Date</InputLabel>
                                    <Select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} label="Date">
                                        {dateFilters.map(filter => <MenuItem key={filter} value={filter}>{filter}</MenuItem>)}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} md={2}>
                                <Button fullWidth variant="contained" onClick={() => searchNews()} disabled={loading} sx={{ fontSize: { xs: '0.85rem', md: '1rem' } }}>
                                    {loading ? 'Searching...' : 'Search'}
                                </Button>
                            </Grid>
                        </Grid>
                    </Paper>

                    {loading && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                            <CircularProgress />
                        </Box>
                    )}

                    {!loading && articles.length === 0 && (
                        <Alert severity="info" sx={{ mb: 3 }}>
                            No articles found. Try adjusting your search criteria.
                        </Alert>
                    )}

                    <Grid container spacing={{ xs: 2, md: 3 }}>
                        {!loading && articles.map((article, index) => (
                            <Grid item xs={12} sm={6} lg={4} key={index}>
                                <Card elevation={0} sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 3, border: '1px solid', borderColor: 'divider', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 8px 16px rgba(0,0,0,0.08)' } }}>
                                    {article.urlToImage && (
                                        <CardMedia component="img" height="180" image={article.urlToImage} alt={article.title} sx={{ objectFit: 'cover' }} />
                                    )}
                                    <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, flexWrap: 'wrap', gap: { xs: 0.5, md: 1 } }}>
                                            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', alignItems: 'center' }}>
                                                <Chip
                                                    label={article.category}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: categoryColors[article.category || 'Current Affairs'],
                                                        color: 'white',
                                                        fontWeight: 600,
                                                        fontSize: '0.7rem'
                                                    }}
                                                />
                                                <Chip
                                                    label={`GD: ${article.gdRelevance}`}
                                                    size="small"
                                                    variant="outlined"
                                                    sx={{
                                                        borderColor: article.gdRelevance === 'High' ? '#16a34a' : article.gdRelevance === 'Medium' ? '#f59e0b' : '#6b7280',
                                                        color: article.gdRelevance === 'High' ? '#16a34a' : article.gdRelevance === 'Medium' ? '#f59e0b' : '#6b7280',
                                                        fontWeight: 600,
                                                        fontSize: '0.7rem'
                                                    }}
                                                />
                                            </Box>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500, fontSize: { xs: '0.7rem', md: '0.75rem' } }}>
                                                {new Date(article.publishedAt).toLocaleDateString()}
                                            </Typography>
                                        </Box>

                                        <Typography variant="h6" fontWeight="bold" sx={{ mb: 1, lineHeight: 1.3, minHeight: { xs: 'auto', md: 60 }, color: '#1a1a1a', fontSize: { xs: '1rem', md: '1.25rem' } }}>
                                            {article.title}
                                        </Typography>

                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, flexGrow: 1, fontSize: { xs: '0.85rem', md: '0.9rem' } }}>
                                            {article.description?.substring(0, 120)}...
                                        </Typography>

                                        <Box sx={{ display: 'flex', gap: { xs: 0.5, md: 1 }, mt: 'auto', flexDirection: { xs: 'column', sm: 'row' } }}>
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                startIcon={<Lightbulb size={16} />}
                                                onClick={() => extractKeyPoints(index)}
                                                disabled={article.isAnalyzing}
                                                sx={{ borderRadius: 2, flex: 1, fontWeight: 600, fontSize: { xs: '0.75rem', md: '0.875rem' } }}
                                            >
                                                {article.isAnalyzing ? 'Analyzing...' : 'Extract Points'}
                                            </Button>
                                            <Button
                                                size="small"
                                                variant="contained"
                                                endIcon={<ExternalLink size={16} />}
                                                href={article.url}
                                                target="_blank"
                                                sx={{ borderRadius: 2, flex: 1, fontWeight: 600, fontSize: { xs: '0.75rem', md: '0.875rem' } }}
                                            >
                                                Read
                                            </Button>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </>
            )}

            {selectedTab === 1 && (
                <>
                    <Box sx={{ mb: { xs: 2, md: 3 }, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                        <Typography variant="h6" fontWeight="bold" sx={{ color: '#1a1a1a', fontSize: { xs: '1rem', md: '1.25rem' } }}>
                            {isMobile ? "AI-Generated Topics" : "AI-Generated GD Topics Based on Current Affairs"}
                        </Typography>
                        <Button
                            variant="outlined"
                            startIcon={topicsLoading ? <CircularProgress size={18} /> : <RefreshCw size={18} />}
                            onClick={loadGDTopics}
                            disabled={topicsLoading}
                            sx={{ borderRadius: 2, fontWeight: 600, fontSize: { xs: '0.85rem', md: '1rem' } }}
                        >
                            {topicsLoading ? 'Generating...' : (isMobile ? 'Refresh' : 'Refresh Topics')}
                        </Button>
                    </Box>

                    {gdTopics.length === 0 && !topicsLoading && (
                        <Alert severity="info" sx={{ mb: 3 }}>
                            Click "Refresh Topics" to generate AI-powered GD topics
                        </Alert>
                    )}

                    <Grid container spacing={{ xs: 2, md: 3 }}>
                        {gdTopics.map((topic, index) => (
                            <Grid item xs={12} md={6} key={index}>
                                <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, borderRadius: 3, border: '2px solid', borderColor: 'primary.light', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 8px 16px rgba(0,0,0,0.08)' } }}>
                                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: { xs: 1.5, md: 2 }, mb: 2 }}>
                                        <Box sx={{ p: 1, bgcolor: 'primary.light', borderRadius: 2, color: 'primary.main' }}>
                                            <Sparkles size={24} />
                                        </Box>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ color: '#1a1a1a', fontSize: { xs: '1rem', md: '1.25rem' } }}>
                                                {topic.topic}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.85rem', md: '0.9rem' } }}>
                                                {topic.context}
                                            </Typography>
                                        </Box>
                                    </Box>

                                    <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                                        <Button
                                            fullWidth
                                            variant="contained"
                                            startIcon={<Lightbulb size={16} />}
                                            onClick={() => handleUnderstandTopic(topic)}
                                            sx={{ borderRadius: 2, fontWeight: 600, fontSize: { xs: '0.85rem', md: '1rem' } }}
                                        >
                                            Analyze with AI
                                        </Button>
                                    </Box>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
                </>
            )}

            {selectedTab === 2 && (
                <Box>
                    <Paper elevation={0} sx={{ p: { xs: 3, md: 4 }, borderRadius: 3, border: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
                        <TrendingUp size={48} color="#ccc" />
                        <Typography variant="h6" sx={{ mt: 2, mb: 1, color: '#1a1a1a', fontSize: { xs: '1.1rem', md: '1.25rem' } }}>
                            Search Any Topic
                        </Typography>
                        <Typography color="text.secondary" sx={{ mb: 3, fontSize: { xs: '0.85rem', md: '0.95rem' } }}>
                            Enter a topic to get news articles and AI-generated insights
                        </Typography>
                        <TextField
                            fullWidth
                            placeholder="e.g., Artificial Intelligence in Healthcare"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyPress={(e) => {
                                if (e.key === 'Enter' && query.trim()) {
                                    searchNews(query);
                                }
                            }}
                            sx={{ mb: 2 }}
                        />
                        <Button
                            variant="contained"
                            size="large"
                            onClick={() => query.trim() && searchNews(query)}
                            disabled={loading || !query.trim()}
                            sx={{ borderRadius: 2, fontWeight: 600, fontSize: { xs: '0.9rem', md: '1rem' } }}
                        >
                            {loading ? 'Searching...' : 'Search & Analyze'}
                        </Button>
                    </Paper>

                    {articles.length > 0 && (
                        <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mt: { xs: 1, md: 2 } }}>
                            {articles.map((article, index) => (
                                <Grid item xs={12} sm={6} lg={4} key={index}>
                                    <Card elevation={0} sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                                        {article.urlToImage && (
                                            <CardMedia component="img" height="180" image={article.urlToImage} alt={article.title} sx={{ objectFit: 'cover' }} />
                                        )}
                                        <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                                            <Box sx={{ display: 'flex', gap: 0.5, mb: 1, flexWrap: 'wrap' }}>
                                                <Chip label={article.category} size="small" sx={{ bgcolor: categoryColors[article.category || 'Current Affairs'], color: 'white', fontWeight: 600, fontSize: '0.7rem' }} />
                                                <Chip label={`GD: ${article.gdRelevance}`} size="small" variant="outlined" sx={{ borderColor: article.gdRelevance === 'High' ? '#16a34a' : '#f59e0b', color: article.gdRelevance === 'High' ? '#16a34a' : '#f59e0b', fontWeight: 600, fontSize: '0.7rem' }} />
                                            </Box>
                                            <Typography variant="h6" fontWeight="bold" sx={{ mb: 1, color: '#1a1a1a', fontSize: { xs: '1rem', md: '1.25rem' } }}>
                                                {article.title}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, flexGrow: 1, fontSize: { xs: '0.85rem', md: '0.9rem' } }}>
                                                {article.description?.substring(0, 120)}...
                                            </Typography>
                                            <Box sx={{ display: 'flex', gap: { xs: 0.5, md: 1 }, flexDirection: { xs: 'column', sm: 'row' } }}>
                                                <Button size="small" variant="outlined" startIcon={<Lightbulb size={16} />} onClick={() => extractKeyPoints(index)} disabled={article.isAnalyzing} sx={{ borderRadius: 2, flex: 1, fontWeight: 600, fontSize: { xs: '0.75rem', md: '0.875rem' } }}>
                                                    {article.isAnalyzing ? 'Analyzing...' : 'Extract Points'}
                                                </Button>
                                                <Button size="small" variant="contained" endIcon={<ExternalLink size={16} />} href={article.url} target="_blank" sx={{ borderRadius: 2, flex: 1, fontWeight: 600, fontSize: { xs: '0.75rem', md: '0.875rem' } }}>
                                                    Read
                                                </Button>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    )}
                </Box>
            )}

            <Dialog
                open={showArticleDialog}
                onClose={() => setShowArticleDialog(false)}
                maxWidth="md"
                fullWidth
                fullScreen={isMobile}
                PaperProps={{ sx: { borderRadius: isMobile ? 0 : 4 } }}
            >
                <DialogTitle sx={{ pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ p: 1.5, bgcolor: 'success.light', borderRadius: 2, display: 'flex' }}>
                            <Lightbulb size={24} color="#16a34a" />
                        </Box>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="h6" fontWeight="bold" sx={{ color: '#1a1a1a', lineHeight: 1.2, fontSize: { xs: '1rem', md: '1.25rem' } }}>
                                AI Analysis: Key Points
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {selectedArticle?.category} • GD Relevance: {selectedArticle?.gdRelevance}
                            </Typography>
                        </Box>
                    </Box>
                </DialogTitle>

                <DialogContent sx={{ pt: 3 }}>
                    {selectedArticle?.isAnalyzing ? (
                        <Box sx={{ textAlign: 'center', py: 6 }}>
                            <CircularProgress size={48} />
                            <Typography sx={{ mt: 3, color: '#1a1a1a', fontSize: '1rem', fontWeight: 500 }}>
                                Analyzing article with AI...
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                Extracting key discussion points
                            </Typography>
                        </Box>
                    ) : (
                        <>
                            <Box sx={{ mb: 3 }}>
                                <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ color: '#1a1a1a' }}>
                                    Article Title
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#1a1a1a', lineHeight: 1.6 }}>
                                    {selectedArticle?.title}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ color: '#1a1a1a' }}>
                                    Key Discussion Points
                                </Typography>
                                <Paper elevation={0} sx={{ p: 3, bgcolor: '#f0fdf4', borderRadius: 3, border: '2px solid #86efac' }}>
                                    {selectedArticle?.keyPoints && parseMarkdown(selectedArticle.keyPoints)}
                                </Paper>
                            </Box>

                            <Box sx={{ mt: 3, p: 2, bgcolor: '#eff6ff', borderRadius: 2, border: '1px solid #bfdbfe' }}>
                                <Typography variant="caption" sx={{ color: '#1e40af', fontSize: '0.85rem', lineHeight: 1.6 }}>
                                    💡 <strong>Tip:</strong> Use these points to prepare for group discussions. Consider different perspectives and real-world examples.
                                </Typography>
                            </Box>
                        </>
                    )}
                </DialogContent>

                <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider', gap: 1, flexDirection: { xs: 'column', sm: 'row' } }}>
                    <Button onClick={() => setShowArticleDialog(false)} variant="outlined" sx={{ fontWeight: 600, borderRadius: 2, px: 3, width: { xs: '100%', sm: 'auto' } }}>
                        Close
                    </Button>
                    {!selectedArticle?.isAnalyzing && selectedArticle?.url && (
                        <Button
                            variant="contained"
                            component="a"
                            href={selectedArticle.url}
                            target="_blank"
                            endIcon={<ExternalLink size={16} />}
                            sx={{ fontWeight: 600, borderRadius: 2, px: 3, width: { xs: '100%', sm: 'auto' } }}
                        >
                            Read Full Article
                        </Button>
                    )}
                </DialogActions>
            </Dialog>

            <Dialog
                open={showTopicDialog}
                onClose={() => setShowTopicDialog(false)}
                maxWidth="md"
                fullWidth
                fullScreen={isMobile}
                PaperProps={{ sx: { borderRadius: isMobile ? 0 : 4, maxHeight: '90vh' } }}
            >
                <DialogTitle sx={{ pb: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Box sx={{ p: 1.5, bgcolor: 'primary.light', borderRadius: 2, display: 'flex' }}>
                                <Sparkles size={24} color="#3b82f6" />
                            </Box>
                            <Box>
                                <Typography variant="h6" fontWeight="bold" sx={{ color: '#1a1a1a', lineHeight: 1.2, fontSize: { xs: '1rem', md: '1.25rem' } }}>
                                    {selectedTopic?.topic}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                                    AI-Generated Analysis
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                </DialogTitle>

                <DialogContent sx={{ pt: 3 }}>
                    {selectedTopic?.isLoading ? (
                        <Box sx={{ textAlign: 'center', py: 6 }}>
                            <CircularProgress size={48} />
                            <Typography sx={{ mt: 3, color: '#1a1a1a', fontSize: '1rem', fontWeight: 500 }}>
                                Analyzing topic with AI...
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                This may take a few moments
                            </Typography>
                        </Box>
                    ) : (
                        <Box>
                            <Box sx={{ mb: 3, p: 2.5, bgcolor: '#f8fafc', borderRadius: 3, border: '1px solid #e2e8f0' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                                    <BookOpen size={18} color="#64748b" />
                                    <Typography variant="subtitle2" fontWeight="bold" sx={{ color: '#1a1a1a', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                        Context
                                    </Typography>
                                </Box>
                                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.9rem', lineHeight: 1.6 }}>
                                    {selectedTopic?.context}
                                </Typography>
                            </Box>

                            <Box sx={{ mb: 3 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                    <Box sx={{ width: 4, height: 24, bgcolor: 'primary.main', borderRadius: 1 }} />
                                    <Typography variant="h6" fontWeight="bold" sx={{ color: '#1a1a1a' }}>
                                        Understanding the Topic
                                    </Typography>
                                </Box>
                                <Paper elevation={0} sx={{ p: 3, bgcolor: '#fafafa', borderRadius: 3, border: '1px solid #e0e0e0' }}>
                                    {selectedTopic?.explanation && parseMarkdown(selectedTopic.explanation)}
                                </Paper>
                            </Box>

                            <Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                    <Box sx={{ width: 4, height: 24, bgcolor: 'success.main', borderRadius: 1 }} />
                                    <Typography variant="h6" fontWeight="bold" sx={{ color: '#1a1a1a' }}>
                                        Key Discussion Points
                                    </Typography>
                                </Box>
                                <Paper elevation={0} sx={{ p: 3, bgcolor: '#f0fdf4', borderRadius: 3, border: '2px solid #86efac', boxShadow: '0 2px 8px rgba(134, 239, 172, 0.1)' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                        <Lightbulb size={18} color="#16a34a" />
                                        <Typography variant="caption" fontWeight="bold" sx={{ color: '#16a34a', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                            For Group Discussion
                                        </Typography>
                                    </Box>
                                    {selectedTopic?.keyPoints && parseMarkdown(selectedTopic.keyPoints)}
                                </Paper>
                            </Box>

                            <Box sx={{ mt: 3, p: 2, bgcolor: '#eff6ff', borderRadius: 2, border: '1px solid #bfdbfe' }}>
                                <Typography variant="caption" sx={{ color: '#1e40af', fontSize: '0.85rem', lineHeight: 1.6 }}>
                                    💡 <strong>Tip:</strong> Use these points as a foundation for your discussion. Consider multiple perspectives and real-world examples to strengthen your arguments.
                                </Typography>
                            </Box>
                        </Box>
                    )}
                </DialogContent>

                <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider', gap: 1, flexDirection: { xs: 'column', sm: 'row' } }}>
                    <Button onClick={() => setShowTopicDialog(false)} variant="outlined" sx={{ fontWeight: 600, borderRadius: 2, px: 3, width: { xs: '100%', sm: 'auto' } }}>
                        Close
                    </Button>
                    <Button
                        variant="contained"
                        sx={{ fontWeight: 600, borderRadius: 2, px: 3, width: { xs: '100%', sm: 'auto' } }}
                        onClick={() => {
                            const content = `Topic: ${selectedTopic?.topic}\n\nContext: ${selectedTopic?.context}\n\nExplanation:\n${selectedTopic?.explanation}\n\nKey Points:\n${selectedTopic?.keyPoints}`;
                            navigator.clipboard.writeText(content);
                        }}
                    >
                        Copy Analysis
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ContentHub;
