// src/pages/SignupPage.jsx - COMPLETE CORRECTED VERSION
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Mail, Lock, User, Building2, Eye, EyeOff, ArrowRight, CheckCircle2, Calendar, MapPin, GraduationCap, Briefcase, Phone, Users, Globe } from "lucide-react";
import Swal from "sweetalert2";
import API from "../services/api";

const features = [
  "AI-powered job matching",
  "Professional CV generator",
  "Real-time job alerts",
  "Analytics dashboard",
];

// Countries and their major cities
const countriesData = [
  { name: "France", cities: ["Paris", "Marseille", "Lyon", "Toulouse", "Nice", "Nantes", "Strasbourg", "Montpellier", "Bordeaux", "Lille"] },
  { name: "United States", cities: ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia", "San Antonio", "San Diego", "Dallas", "San Jose"] },
  { name: "United Kingdom", cities: ["London", "Birmingham", "Manchester", "Glasgow", "Liverpool", "Bristol", "Sheffield", "Leeds", "Edinburgh", "Leicester"] },
  { name: "Germany", cities: ["Berlin", "Hamburg", "Munich", "Cologne", "Frankfurt", "Stuttgart", "Düsseldorf", "Leipzig", "Dortmund", "Essen"] },
  { name: "Canada", cities: ["Toronto", "Montreal", "Vancouver", "Calgary", "Edmonton", "Ottawa", "Winnipeg", "Quebec City", "Hamilton", "Kitchener"] },
  { name: "Australia", cities: ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide", "Gold Coast", "Newcastle", "Canberra", "Wollongong", "Logan City"] },
  { name: "Spain", cities: ["Madrid", "Barcelona", "Valencia", "Seville", "Zaragoza", "Málaga", "Murcia", "Palma de Mallorca", "Las Palmas", "Bilbao"] },
  { name: "Italy", cities: ["Rome", "Milan", "Naples", "Turin", "Palermo", "Genoa", "Bologna", "Florence", "Bari", "Catania"] },
  { name: "Tunisia", cities: ["Tunis", "Sfax", "Sousse", "Ettadhamen", "Kairouan", "Gabès", "Bizerte", "Aryanah", "Gafsa", "La Marsa"] },
  { name: "Morocco", cities: ["Casablanca", "Rabat", "Fes", "Marrakech", "Tangier", "Agadir", "Meknes", "Oujda", "Kenitra", "Tetouan"] },
  { name: "Algeria", cities: ["Algiers", "Oran", "Constantine", "Annaba", "Blida", "Batna", "Djelfa", "Sétif", "Sidi Bel Abbès", "Biskra"] },
  { name: "Egypt", cities: ["Cairo", "Alexandria", "Giza", "Shubra El Kheima", "Port Said", "Suez", "Luxor", "Mansoura", "Tanta", "Asyut"] },
  { name: "Turkey", cities: ["Istanbul", "Ankara", "Izmir", "Bursa", "Adana", "Gaziantep", "Konya", "Antalya", "Kayseri", "Mersin"] },
  { name: "United Arab Emirates", cities: ["Dubai", "Abu Dhabi", "Sharjah", "Al Ain", "Ajman", "Ras Al Khaimah", "Fujairah", "Umm Al Quwain", "Khor Fakkan", "Dibba"] },
  { name: "Qatar", cities: ["Doha", "Al Rayyan", "Al Wakrah", "Al Khor", "Umm Salal", "Mesaieed", "Al Shamal", "Al Daayen", "Dukhan", "Al Ghuwariyah"] },
  { name: "Saudi Arabia", cities: ["Riyadh", "Jeddah", "Mecca", "Medina", "Dammam", "Taif", "Tabuk", "Buraydah", "Khamis Mushait", "Al Hufuf"] },
  { name: "South Africa", cities: ["Johannesburg", "Cape Town", "Durban", "Pretoria", "Port Elizabeth", "Bloemfontein", "Kimberley", "Polokwane", "Nelspruit", "Rustenburg"] },
];

const SignupPage = () => {
  const [role, setRole] = useState("candidat");
  
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [telephone, setTelephone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [errors, setErrors] = useState({});
  
  const [dateNaissance, setDateNaissance] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [searchCountry, setSearchCountry] = useState("");
  const [searchCity, setSearchCity] = useState("");
  const [niveauEtudes, setNiveauEtudes] = useState("");
  const [anneesExperience, setAnneesExperience] = useState("");
  const [imageURL, setImageURL] = useState(null);
  
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  
  const [nomEntreprise, setNomEntreprise] = useState("");
  const [secteurActivite, setSecteurActivite] = useState("");
  const [taille, setTaille] = useState("");
  
  const navigate = useNavigate();

  const filteredCountries = countriesData.filter(country =>
    country.name.toLowerCase().includes(searchCountry.toLowerCase())
  );

  const getCitiesForCountry = () => {
    const country = countriesData.find(c => c.name === selectedCountry);
    return country ? country.cities : [];
  };

  const filteredCities = getCitiesForCountry().filter(city =>
    city.toLowerCase().includes(searchCity.toLowerCase())
  );

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const validateForm = () => {
    const newErrors = {};
    
    if (!nom) newErrors.nom = "Last name is required";
    if (!prenom) newErrors.prenom = "First name is required";
    if (!email) newErrors.email = "Email is required";
    if (!password) newErrors.password = "Password is required";
    if (password.length < 6) newErrors.password = "Password must be at least 6 characters";
    if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = "Email is invalid";
    if (!telephone) newErrors.telephone = "Phone number is required";
    
    if (role === "candidat") {
      if (!dateNaissance) newErrors.dateNaissance = "Date of birth is required";
      if (!selectedCountry) newErrors.selectedCountry = "Country is required";
      if (!selectedCity) newErrors.selectedCity = "City is required";
      if (!niveauEtudes) newErrors.niveauEtudes = "Education level is required";
      if (anneesExperience === "" || anneesExperience === null) newErrors.anneesExperience = "Years of experience is required";
      if (isNaN(parseInt(anneesExperience))) newErrors.anneesExperience = "Years of experience must be a number";
      if (parseInt(anneesExperience) < 0) newErrors.anneesExperience = "Years of experience cannot be negative";
    }
    
    if (role === "entreprise") {
      if (!nomEntreprise) newErrors.nomEntreprise = "Company name is required";
      if (!secteurActivite) newErrors.secteurActivite = "Industry sector is required";
      if (!taille) newErrors.taille = "Company size is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageURL(file);
    }
  };

  const handleCountrySelect = (country) => {
    setSelectedCountry(country);
    setSearchCountry(country);
    setSelectedCity("");
    setSearchCity("");
    setShowCountryDropdown(false);
  };

  const handleCitySelect = (city) => {
    setSelectedCity(city);
    setSearchCity(city);
    setShowCityDropdown(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);

    try {
      const fullLocation = `${selectedCity}, ${selectedCountry}`;
      
      if (role === "candidat") {
        // ✅ Prepare data matching backend exactly with CORRECT field names
        const candidateData = {
          nom: nom.trim(),
          prenom: prenom.trim(),
          email: email.trim().toLowerCase(),
          password: password,
          telephone: telephone.trim(),
          dateNaissance: dateNaissance,  // Send as YYYY-MM-DD string
          ville: fullLocation,
          niveauEtudes: niveauEtudes,
          anneeExperience: parseInt(anneesExperience) || 0,  // ✅ SINGULAR: anneeExperience
          dateInscription: new Date().toISOString(),  // ✅ ISO string
        };
        
        console.log("📝 Sending candidate data:", JSON.stringify(candidateData, null, 2));
        
        let response;
        
        // Handle image upload if present
        if (imageURL) {
          const formData = new FormData();
          formData.append('nom', candidateData.nom);
          formData.append('prenom', candidateData.prenom);
          formData.append('email', candidateData.email);
          formData.append('password', candidateData.password);
          formData.append('telephone', candidateData.telephone);
          formData.append('dateNaissance', candidateData.dateNaissance);
          formData.append('ville', candidateData.ville);
          formData.append('niveauEtudes', candidateData.niveauEtudes);
          formData.append('anneeExperience', candidateData.anneeExperience.toString());
          formData.append('dateInscription', candidateData.dateInscription);
          formData.append('imageURL', imageURL);
          
          response = await API.RegisterCandidate(formData);
        } else {
          response = await API.RegisterCandidate(candidateData);
        }
        
        console.log("✅ Registration response:", response.data);
        
        Swal.fire({
          icon: "success",
          title: "Inscription réussie!",
          text: "Votre compte candidat a été créé avec succès",
          confirmButtonText: "Se connecter",
        }).then(() => {
          navigate("/login");
        });
      } else {
        // Company registration
        const companyData = {
          nom: nom.trim(),
          prenom: prenom.trim(),
          email: email.trim().toLowerCase(),
          password: password,
          telephone: telephone.trim(),
          nomEntreprise: nomEntreprise.trim(),
          secteurActivite: secteurActivite,
          taille: taille,
          dateInscription: new Date().toISOString(),
        };
        
        console.log("📝 Sending company data:", JSON.stringify(companyData, null, 2));
        
        const response = await API.RegisterCompany(companyData);
        
        Swal.fire({
          icon: "success",
          title: "Inscription réussie!",
          text: "Votre compte entreprise a été créé avec succès",
          confirmButtonText: "Se connecter",
        }).then(() => {
          navigate("/login");
        });
      }
      
    } catch (error) {
      console.error("❌ Registration error:", error);
      console.error("Error response:", error.response?.data);
      
      let errorMessage = "Une erreur s'est produite lors de l'inscription";
      
      if (error.response?.data?.message) {
        const message = error.response.data.message;
        if (Array.isArray(message)) {
          errorMessage = message.join(", ");
        } else if (typeof message === "object") {
          const fieldErrors = Object.entries(message)
            .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(", ") : errors}`)
            .join("\n");
          errorMessage = fieldErrors;
        } else {
          errorMessage = message;
        }
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }
      
      Swal.fire({
        icon: "error",
        title: "Erreur d'inscription",
        text: errorMessage,
        confirmButtonText: "OK",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/20 via-background to-secondary/20 p-4 pt-24">
      <div className="w-full max-w-5xl">
        <div
          className="bg-card rounded-2xl shadow-xl overflow-hidden border border-border"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(20px)",
            transition: "opacity 0.5s ease-out, transform 0.5s ease-out",
          }}
        >
          <div className="grid md:grid-cols-2">
            {/* Left Panel */}
            <div className="bg-gradient-to-br from-primary to-secondary p-8 text-white">
              <Link to="/" className="inline-flex items-center gap-2 mb-8">
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="font-bold text-lg">TalentMatch AI</span>
              </Link>
              <h2 className="text-2xl font-bold mb-4">Join the future of hiring</h2>
              <p className="text-white/80 mb-8">Thousands of job seekers trust TalentMatch AI</p>
              <div className="space-y-4">
                {features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-white/80" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Panel - Form */}
            <div className="p-8 max-h-[80vh] overflow-y-auto">
              <h1 className="text-2xl font-bold mb-2">Create an account</h1>
              <p className="text-muted-foreground text-sm mb-6">Start your career journey today</p>

              {/* Role Selection */}
              <div className="flex gap-3 mb-6">
                <button
                  type="button"
                  onClick={() => setRole("candidat")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-all ${
                    role === "candidat"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <User className="w-4 h-4" />
                  Candidate
                </button>
                <button
                  type="button"
                  onClick={() => setRole("entreprise")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-all ${
                    role === "entreprise"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  Recruiter
                </button>
              </div>

              <div className="mb-4">
                <h3 className="text-sm font-semibold text-foreground mb-3">Contact Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>First Name *</Label>
                    <div className="relative mt-1">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="John"
                        className={`pl-10 ${errors.prenom ? "border-red-500" : ""}`}
                        value={prenom}
                        onChange={(e) => setPrenom(e.target.value)}
                      />
                      {errors.prenom && <p className="text-xs text-red-500 mt-1">{errors.prenom}</p>}
                    </div>
                  </div>
                  <div>
                    <Label>Last Name *</Label>
                    <div className="relative mt-1">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Doe"
                        className={`pl-10 ${errors.nom ? "border-red-500" : ""}`}
                        value={nom}
                        onChange={(e) => setNom(e.target.value)}
                      />
                      {errors.nom && <p className="text-xs text-red-500 mt-1">{errors.nom}</p>}
                    </div>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {role === "entreprise" && (
                  <div>
                    <Label>Company Name *</Label>
                    <div className="relative mt-1">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Acme Corp"
                        className={`pl-10 ${errors.nomEntreprise ? "border-red-500" : ""}`}
                        value={nomEntreprise}
                        onChange={(e) => setNomEntreprise(e.target.value)}
                      />
                      {errors.nomEntreprise && <p className="text-xs text-red-500 mt-1">{errors.nomEntreprise}</p>}
                    </div>
                  </div>
                )}

                <div>
                  <Label>Email *</Label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="john@example.com"
                      className={`pl-10 ${errors.email ? "border-red-500" : ""}`}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                  </div>
                </div>

                <div>
                  <Label>Phone Number *</Label>
                  <div className="relative mt-1">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="tel"
                      placeholder="+33 6 12 34 56 78"
                      className={`pl-10 ${errors.telephone ? "border-red-500" : ""}`}
                      value={telephone}
                      onChange={(e) => setTelephone(e.target.value)}
                    />
                    {errors.telephone && <p className="text-xs text-red-500 mt-1">{errors.telephone}</p>}
                  </div>
                </div>

                <div>
                  <Label>Password *</Label>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Min. 6 characters"
                      className={`pl-10 pr-10 ${errors.password ? "border-red-500" : ""}`}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Password must be at least 6 characters</p>
                </div>

                {role === "candidat" && (
                  <>
                    <div>
                      <Label>Date of Birth *</Label>
                      <div className="relative mt-1">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          type="date"
                          className={`pl-10 ${errors.dateNaissance ? "border-red-500" : ""}`}
                          value={dateNaissance}
                          onChange={(e) => setDateNaissance(e.target.value)}
                        />
                        {errors.dateNaissance && <p className="text-xs text-red-500 mt-1">{errors.dateNaissance}</p>}
                      </div>
                    </div>

                    {/* Country Selection */}
                    <div>
                      <Label>Country *</Label>
                      <div className="relative mt-1">
                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          placeholder="Search for a country..."
                          className={`pl-10 ${errors.selectedCountry ? "border-red-500" : ""}`}
                          value={selectedCountry}
                          onChange={(e) => {
                            setSelectedCountry(e.target.value);
                            setSearchCountry(e.target.value);
                            setShowCountryDropdown(true);
                          }}
                          onFocus={() => setShowCountryDropdown(true)}
                          onBlur={() => setTimeout(() => setShowCountryDropdown(false), 200)}
                        />
                        {errors.selectedCountry && <p className="text-xs text-red-500 mt-1">{errors.selectedCountry}</p>}
                        
                        {showCountryDropdown && searchCountry && filteredCountries.length > 0 && (
                          <div className="absolute z-10 mt-1 w-full bg-card border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                            {filteredCountries.map((country) => (
                              <button
                                key={country.name}
                                type="button"
                                onClick={() => handleCountrySelect(country.name)}
                                className="w-full text-left px-4 py-2 hover:bg-muted transition-colors text-sm"
                              >
                                {country.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* City Selection */}
                    {selectedCountry && (
                      <div>
                        <Label>City *</Label>
                        <div className="relative mt-1">
                          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input
                            placeholder="Search for a city..."
                            className={`pl-10 ${errors.selectedCity ? "border-red-500" : ""}`}
                            value={selectedCity}
                            onChange={(e) => {
                              setSelectedCity(e.target.value);
                              setSearchCity(e.target.value);
                              setShowCityDropdown(true);
                            }}
                            onFocus={() => setShowCityDropdown(true)}
                            onBlur={() => setTimeout(() => setShowCityDropdown(false), 200)}
                          />
                          {errors.selectedCity && <p className="text-xs text-red-500 mt-1">{errors.selectedCity}</p>}
                          
                          {showCityDropdown && searchCity && filteredCities.length > 0 && (
                            <div className="absolute z-10 mt-1 w-full bg-card border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                              {filteredCities.map((city) => (
                                <button
                                  key={city}
                                  type="button"
                                  onClick={() => handleCitySelect(city)}
                                  className="w-full text-left px-4 py-2 hover:bg-muted transition-colors text-sm"
                                >
                                  {city}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div>
                      <Label>Education Level *</Label>
                      <div className="relative mt-1">
                        <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <select
                          className={`w-full px-3 py-2 rounded-lg border ${errors.niveauEtudes ? "border-red-500" : "border-border"} bg-background pl-10`}
                          value={niveauEtudes}
                          onChange={(e) => setNiveauEtudes(e.target.value)}
                        >
                          <option value="">Select education level</option>
                          <option value="Baccalaureat">Baccalauréat</option>
                          <option value="Licence">Licence (BAC+3)</option>
                          <option value="Master">Master (BAC+5)</option>
                          <option value="Doctorat">Doctorat (BAC+8)</option>
                        </select>
                        {errors.niveauEtudes && <p className="text-xs text-red-500 mt-1">{errors.niveauEtudes}</p>}
                      </div>
                    </div>

                    <div>
                      <Label>Years of Experience *</Label>
                      <div className="relative mt-1">
                        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          type="number"
                          placeholder="0"
                          min="0"
                          className={`pl-10 ${errors.anneesExperience ? "border-red-500" : ""}`}
                          value={anneesExperience}
                          onChange={(e) => setAnneesExperience(e.target.value)}
                        />
                        {errors.anneesExperience && <p className="text-xs text-red-500 mt-1">{errors.anneesExperience}</p>}
                      </div>
                    </div>

                    <div>
                      <Label>Profile Image (Optional)</Label>
                      <div className="relative mt-1">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="w-full px-3 py-2 rounded-lg border border-border bg-background file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/90"
                        />
                      </div>
                    </div>
                  </>
                )}

                {role === "entreprise" && (
                  <>
                    <div>
                      <Label>Industry Sector *</Label>
                      <div className="relative mt-1">
                        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          placeholder="Technology, Finance, Healthcare, etc."
                          className={`pl-10 ${errors.secteurActivite ? "border-red-500" : ""}`}
                          value={secteurActivite}
                          onChange={(e) => setSecteurActivite(e.target.value)}
                        />
                        {errors.secteurActivite && <p className="text-xs text-red-500 mt-1">{errors.secteurActivite}</p>}
                      </div>
                    </div>

                    <div>
                      <Label>Company Size *</Label>
                      <div className="relative mt-1">
                        <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <select
                          className={`w-full px-3 py-2 rounded-lg border ${errors.taille ? "border-red-500" : "border-border"} bg-background pl-10`}
                          value={taille}
                          onChange={(e) => setTaille(e.target.value)}
                        >
                          <option value="">Select company size</option>
                          <option value="1-10">1-10 employees</option>
                          <option value="11-50">11-50 employees</option>
                          <option value="51-200">51-200 employees</option>
                          <option value="201-500">201-500 employees</option>
                          <option value="501+">501+ employees</option>
                        </select>
                        {errors.taille && <p className="text-xs text-red-500 mt-1">{errors.taille}</p>}
                      </div>
                    </div>
                  </>
                )}

                <Button type="submit" className="w-full bg-gradient-primary hover:shadow-glow transition-all" disabled={loading}>
                  {loading ? "Creating account..." : "Create account"}
                  {!loading && <ArrowRight className="w-4 h-4 ml-2" />}
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link to="/login" className="text-primary font-medium hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;