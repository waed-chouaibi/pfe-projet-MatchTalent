// src/pages/CompaniesPage.jsx - COMPLETE CORRECTED VERSION
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Search,
    Building2,
    MapPin,
    Users,
    Briefcase,
    Star,
    Loader2,
    AlertCircle,
    Filter,
    TrendingUp,
    ChevronRight,
    Sparkles,
    ChevronLeft
} from 'lucide-react';
import CompanyService from '@/services/company.service';

const CompaniesPage = () => {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedIndustry, setSelectedIndustry] = useState('all');
    const [industries, setIndustries] = useState(['all']);
    const [searching, setSearching] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        totalItems: 0,
        hasNextPage: false,
        hasPreviousPage: false
    });

    // ─────────────────────────────────────────────────────────────
    // Fetch companies — called with explicit page argument so it
    // never reads stale state from a closure.
    // ─────────────────────────────────────────────────────────────
    const fetchCompanies = useCallback(async (page = 1, industry = selectedIndustry) => {
        setLoading(true);
        setError(null);

        try {
            const params = {
                page,
                limit: 9,
                sortBy: 'createdAt',
                sortOrder: 'DESC',
                // FIX #3: pass industry as an argument instead of reading from stale closure
                ...(industry !== 'all' && { industry }),
            };

            const response = await CompanyService.getCompanies(params);
            setCompanies(response.data);
            setPagination({
                page: response.pagination.page,
                totalPages: response.pagination.totalPages,
                totalItems: response.pagination.totalItems,
                hasNextPage: response.pagination.hasNextPage,
                hasPreviousPage: response.pagination.hasPreviousPage,
            });
        } catch (err) {
            console.error('Error fetching companies:', err);
            setError(err.message || 'Failed to load companies');
        } finally {
            setLoading(false);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // intentionally empty — we pass values as arguments

    // ─────────────────────────────────────────────────────────────
    // FIX #2: CompanyService.getIndustries() returns the raw list;
    // we prepend 'all' exactly once here.
    // ─────────────────────────────────────────────────────────────
    const fetchIndustries = useCallback(async () => {
        try {
            const industryList = await CompanyService.getIndustries();
            setIndustries(['all', ...industryList]);
        } catch (err) {
            console.error('Error fetching industries:', err);
            setIndustries(['all', 'Technology', 'Finance', 'Healthcare', 'Education', 'Retail']);
        }
    }, []);

    // Initial load
    useEffect(() => {
        fetchCompanies(1, 'all');
        fetchIndustries();
    }, [fetchCompanies, fetchIndustries]);

    // ─────────────────────────────────────────────────────────────
    // FIX #3: industry filter — just update state; the useEffect
    // below re-fetches reactively with the correct new value.
    // ─────────────────────────────────────────────────────────────
    const handleIndustryFilter = (industry) => {
        setSelectedIndustry(industry);
        setCurrentPage(1);
        setSearchTerm(''); // clear search when switching industry
    };

    // Re-fetch whenever the selected industry changes
    useEffect(() => {
        fetchCompanies(1, selectedIndustry);
    }, [selectedIndustry, fetchCompanies]);

    const handleSearch = async () => {
        if (!searchTerm.trim()) {
            fetchCompanies(1, selectedIndustry);
            return;
        }

        setSearching(true);
        setError(null);

        try {
            const results = await CompanyService.searchCompanies(searchTerm);
            setCompanies(results);
            // Search returns a flat array — reset pagination to reflect that
            setPagination({
                page: 1,
                totalPages: 1,
                totalItems: results.length,
                hasNextPage: false,
                hasPreviousPage: false,
            });
        } catch (err) {
            console.error('Error searching companies:', err);
            setError(err.message || 'Search failed');
        } finally {
            setSearching(false);
        }
    };

    const handlePageChange = (newPage) => {
        if (newPage < 1 || newPage > pagination.totalPages) return;
        setCurrentPage(newPage);
        fetchCompanies(newPage, selectedIndustry);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') handleSearch();
    };

    const handleClearSearch = () => {
        setSearchTerm('');
        fetchCompanies(1, selectedIndustry);
    };

    // ─────────────────────────────────────────────────────────────
    // Render
    // ─────────────────────────────────────────────────────────────
    if (loading) {
        return (
            <div className="pt-24 min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
                <div className="flex flex-col items-center justify-center min-h-[60vh]">
                    <div className="relative">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] animate-pulse" />
                        <Loader2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 animate-spin text-white" />
                    </div>
                    <p className="mt-6 text-muted-foreground font-medium">Discovering top companies...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="pt-24 min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
                <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                    <AlertCircle className="w-12 h-12 text-red-500" />
                    <p className="text-lg font-medium text-red-600">{error}</p>
                    <Button onClick={() => fetchCompanies(1, selectedIndustry)} variant="outline">
                        Try again
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="pt-24 min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#48a3e0]/10 to-[#ff3c00]/10 border border-[#48a3e0]/20 mb-4">
                        <Sparkles className="w-4 h-4 text-[#48a3e0]" />
                        <span className="text-sm font-medium text-[#48a3e0]">
                            {pagination.totalItems > 0 ? `${pagination.totalItems} companies` : 'Companies'}
                        </span>
                    </div>
                    <h1 className="text-4xl font-bold mb-4">
                        Find Your Dream{' '}
                        <span className="bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] bg-clip-text text-transparent">
                            Company
                        </span>
                    </h1>
                    <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                        Explore top companies hiring right now and discover where you belong.
                    </p>
                </div>

                {/* Search bar */}
                <div className="flex gap-3 mb-8 max-w-2xl mx-auto">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Search companies..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyPress={handleKeyPress}
                            className="pl-10 h-11 rounded-xl border-slate-200 dark:border-slate-700"
                        />
                    </div>
                    <Button
                        onClick={handleSearch}
                        disabled={searching}
                        className="h-11 px-6 bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] rounded-xl"
                    >
                        {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
                    </Button>
                </div>

                {/* Industry filter tabs */}
                <div className="flex flex-wrap gap-2 mb-8 justify-center">
                    {industries.map((industry) => (
                        <Button
                            key={industry}
                            variant={selectedIndustry === industry ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => handleIndustryFilter(industry)}
                            className={
                                selectedIndustry === industry
                                    ? 'bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] border-0 rounded-full'
                                    : 'rounded-full border-slate-200 dark:border-slate-700'
                            }
                        >
                            {industry === 'all' ? 'All Industries' : industry}
                        </Button>
                    ))}
                </div>

                {/* Results count / clear search */}
                <div className="flex items-center justify-between mb-6">
                    <p className="text-sm text-muted-foreground">
                        {searching
                            ? 'Searching...'
                            : `Showing ${companies.length} of ${pagination.totalItems} companies`}
                    </p>
                    {searchTerm && (
                        <Button variant="ghost" size="sm" onClick={handleClearSearch} className="text-sm gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            Clear search
                        </Button>
                    )}
                </div>

                {/* Companies grid */}
                {companies.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="w-24 h-24 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-6">
                            <Building2 className="w-12 h-12 text-muted-foreground" />
                        </div>
                        <h3 className="text-xl font-semibold mb-2">No companies found</h3>
                        <p className="text-muted-foreground mb-6">
                            {searchTerm ? `No results for "${searchTerm}"` : 'Check back later for new companies'}
                        </p>
                        {searchTerm && (
                            <Button onClick={handleClearSearch} variant="outline" className="gap-2">
                                Browse all companies
                            </Button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {companies.map((company, index) => (
                                <div
                                    key={company.id}
                                    className="group relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-fade-in"
                                    style={{ animationDelay: `${index * 50}ms` }}
                                >
                                    <div
                                        className="absolute inset-0 bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl -z-10"
                                        style={{ padding: '1px' }}
                                    />

                                    <div className="relative bg-white dark:bg-slate-900 rounded-2xl m-[1px]">
                                        {/* Card header / cover */}
                                        <div className="relative h-32 rounded-t-2xl bg-gradient-to-r from-[#48a3e0]/5 to-[#ff3c00]/5 overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-r from-[#48a3e0]/10 to-[#ff3c00]/10 group-hover:from-[#48a3e0]/20 group-hover:to-[#ff3c00]/20 transition-all" />
                                            <div className="absolute -bottom-6 left-5">
                                                <div className="w-16 h-16 rounded-xl shadow-lg flex items-center justify-center text-xl font-bold bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] text-white ring-4 ring-white dark:ring-slate-900">
                                                    {company.logo ? (
                                                        <img src={company.logo} alt={company.name} className="w-full h-full object-cover rounded-xl" />
                                                    ) : (
                                                        company.name?.slice(0, 2).toUpperCase()
                                                    )}
                                                </div>
                                            </div>
                                            <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm shadow-sm">
                                                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                                                <span className="text-xs font-semibold">{company.rating || 4.5}</span>
                                            </div>
                                        </div>

                                        {/* Card body */}
                                        <div className="p-5 pt-8">
                                            <div className="mb-2">
                                                <h3 className="font-bold text-lg group-hover:text-[#48a3e0] transition-colors line-clamp-1">
                                                    {company.name}
                                                </h3>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                                    <MapPin className="w-3.5 h-3.5" />
                                                    <span className="line-clamp-1">{company.location || 'Remote Worldwide'}</span>
                                                </div>
                                            </div>

                                            <p className="text-sm text-muted-foreground mt-3 line-clamp-2 leading-relaxed">
                                                {company.description ||
                                                    `${company.name} is a leading company in the ${company.industry || 'technology'} industry, committed to innovation and excellence.`}
                                            </p>

                                            <div className="flex flex-wrap gap-2 mt-4">
                                                {company.industry && (
                                                    <Badge variant="secondary" className="text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200">
                                                        {company.industry}
                                                    </Badge>
                                                )}
                                                <Badge variant="secondary" className="text-xs gap-1 bg-slate-100 dark:bg-slate-800">
                                                    <Briefcase className="w-3 h-3" />
                                                    {company.jobsCount || 0} jobs
                                                </Badge>
                                                <Badge variant="secondary" className="text-xs gap-1 bg-slate-100 dark:bg-slate-800">
                                                    <Users className="w-3 h-3" />
                                                    {company.size || '50-200'}
                                                </Badge>
                                            </div>

                                            <Button
                                                className="w-full mt-5 bg-gradient-to-r from-[#48a3e0] to-[#ff3c00] hover:shadow-lg hover:shadow-[#48a3e0]/20 transition-all rounded-xl group/btn"
                                                asChild
                                            >
                                                <Link to={`/companies/${company.id}`}>
                                                    View Company
                                                    <ChevronRight className="w-4 h-4 ml-1 transition-transform group-hover/btn:translate-x-0.5" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination */}
                        {pagination.totalPages > 1 && (
                            <div className="flex justify-center items-center gap-2 mt-8">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handlePageChange(pagination.page - 1)}
                                    disabled={!pagination.hasPreviousPage}
                                >
                                    <ChevronLeft className="w-4 h-4 mr-1" />
                                    Previous
                                </Button>

                                <div className="flex gap-1">
                                    {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                                        let pageNum;
                                        if (pagination.totalPages <= 5) {
                                            pageNum = i + 1;
                                        } else if (pagination.page <= 3) {
                                            pageNum = i + 1;
                                        } else if (pagination.page >= pagination.totalPages - 2) {
                                            pageNum = pagination.totalPages - 4 + i;
                                        } else {
                                            pageNum = pagination.page - 2 + i;
                                        }

                                        return (
                                            <Button
                                                key={pageNum}
                                                variant={pagination.page === pageNum ? 'default' : 'outline'}
                                                size="sm"
                                                onClick={() => handlePageChange(pageNum)}
                                                className={
                                                    pagination.page === pageNum
                                                        ? 'bg-gradient-to-r from-[#48a3e0] to-[#ff3c00]'
                                                        : ''
                                                }
                                            >
                                                {pageNum}
                                            </Button>
                                        );
                                    })}
                                </div>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handlePageChange(pagination.page + 1)}
                                    disabled={!pagination.hasNextPage}
                                >
                                    Next
                                    <ChevronRight className="w-4 h-4 ml-1" />
                                </Button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default CompaniesPage;