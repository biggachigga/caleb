import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { insertMarketplaceItemSchema } from "@shared/schema";
import type { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Upload, DollarSign, MapPin, User, Mail, Phone } from "lucide-react";
import { Link } from "wouter";

type FormData = z.infer<typeof insertMarketplaceItemSchema>;

const equipmentCategories = [
  "Tractors",
  "Harvesters", 
  "Planting Equipment",
  "Tillage Equipment",
  "Sprayers",
  "Livestock Equipment",
  "Irrigation Systems",
  "Hand Tools",
  "Seeds & Plants",
  "Fertilizers",
  "Greenhouses",
  "Other Equipment"
];

export default function MarketplacePost() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get user info from localStorage (in real app would come from auth)
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

  const form = useForm<FormData>({
    resolver: zodResolver(insertMarketplaceItemSchema),
    defaultValues: {
      userId: currentUser.id || 'demo-user',
      sellerName: currentUser.username || '',
      sellerEmail: currentUser.email || '',
      sellerPhone: '',
      title: '',
      description: '',
      category: '',
      condition: 'good',
      price: 0,
      location: '',
      imageUrls: []
    }
  });

  const createListingMutation = useMutation({
    mutationFn: async (data: FormData) => {
      return apiRequest("POST", "/api/marketplace/items", data);
    },
    onSuccess: () => {
      toast({
        title: "Listing Posted Successfully!",
        description: "Your equipment is now live in the marketplace.",
      });
      form.reset();
      // Navigate back to marketplace
      window.location.href = '/marketplace';
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Post Listing",
        description: error.message,
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsSubmitting(false);
    }
  });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    createListingMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/marketplace">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Marketplace
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Post Equipment</h1>
            <p className="text-gray-600 dark:text-gray-300">Share your agricultural equipment with the community</p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="md:col-span-2">
            <Card className="shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5 text-green-600" />
                  Equipment Details
                </CardTitle>
                <CardDescription>
                  Fill out the information below to list your equipment
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Contact Information */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="sellerName" className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Your Name *
                      </Label>
                      <Input
                        id="sellerName"
                        {...form.register("sellerName")}
                        placeholder="John Smith"
                        className="bg-white/50 dark:bg-gray-700/50"
                      />
                      {form.formState.errors.sellerName && (
                        <p className="text-sm text-red-500">{form.formState.errors.sellerName.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="sellerEmail" className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        Email Address *
                      </Label>
                      <Input
                        id="sellerEmail"
                        type="email"
                        {...form.register("sellerEmail")}
                        placeholder="john@farm.com"
                        className="bg-white/50 dark:bg-gray-700/50"
                      />
                      {form.formState.errors.sellerEmail && (
                        <p className="text-sm text-red-500">{form.formState.errors.sellerEmail.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="sellerPhone" className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        Phone Number (Optional)
                      </Label>
                      <Input
                        id="sellerPhone"
                        {...form.register("sellerPhone")}
                        placeholder="(555) 123-4567"
                        className="bg-white/50 dark:bg-gray-700/50"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="location" className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        Location *
                      </Label>
                      <Input
                        id="location"
                        {...form.register("location")}
                        placeholder="Cedar Falls, IA"
                        className="bg-white/50 dark:bg-gray-700/50"
                      />
                      {form.formState.errors.location && (
                        <p className="text-sm text-red-500">{form.formState.errors.location.message}</p>
                      )}
                    </div>
                  </div>

                  {/* Equipment Information */}
                  <div className="space-y-2">
                    <Label htmlFor="title">Equipment Title *</Label>
                    <Input
                      id="title"
                      {...form.register("title")}
                      placeholder="John Deere 5075E Tractor"
                      className="bg-white/50 dark:bg-gray-700/50"
                    />
                    {form.formState.errors.title && (
                      <p className="text-sm text-red-500">{form.formState.errors.title.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      {...form.register("description")}
                      placeholder="Describe the equipment condition, features, hours of use, maintenance history, etc."
                      rows={4}
                      className="bg-white/50 dark:bg-gray-700/50"
                    />
                    {form.formState.errors.description && (
                      <p className="text-sm text-red-500">{form.formState.errors.description.message}</p>
                    )}
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select
                        value={form.watch("category")}
                        onValueChange={(value) => form.setValue("category", value)}
                      >
                        <SelectTrigger className="bg-white/50 dark:bg-gray-700/50">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {equipmentCategories.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {form.formState.errors.category && (
                        <p className="text-sm text-red-500">{form.formState.errors.category.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="condition">Condition *</Label>
                      <Select
                        value={form.watch("condition")}
                        onValueChange={(value) => form.setValue("condition", value as any)}
                      >
                        <SelectTrigger className="bg-white/50 dark:bg-gray-700/50">
                          <SelectValue placeholder="Select condition" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">New</SelectItem>
                          <SelectItem value="like-new">Like New</SelectItem>
                          <SelectItem value="good">Good</SelectItem>
                          <SelectItem value="fair">Fair</SelectItem>
                          <SelectItem value="poor">Poor</SelectItem>
                        </SelectContent>
                      </Select>
                      {form.formState.errors.condition && (
                        <p className="text-sm text-red-500">{form.formState.errors.condition.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="price" className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4" />
                        Price (USD) *
                      </Label>
                      <Input
                        id="price"
                        type="number"
                        {...form.register("price", { valueAsNumber: true })}
                        placeholder="25000"
                        min="1"
                        className="bg-white/50 dark:bg-gray-700/50"
                      />
                      {form.formState.errors.price && (
                        <p className="text-sm text-red-500">{form.formState.errors.price.message}</p>
                      )}
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-3"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Posting..." : "Post Equipment"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Info Sidebar */}
          <div className="space-y-4">
            <Card className="shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg">Posting Guidelines</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                  <p>Be honest about the condition and any issues</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                  <p>Include all relevant specifications and features</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                  <p>Respond promptly to buyer inquiries</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                  <p>Price competitively based on market value</p>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-0 bg-blue-50/80 dark:bg-blue-900/30 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg text-blue-700 dark:text-blue-300">Safety Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  <p>Meet buyers in safe, public locations</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  <p>Verify buyer identity before meetings</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  <p>Use secure payment methods</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  <p>Trust your instincts in all interactions</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}