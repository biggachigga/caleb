import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Shield, FileText, Eye } from "lucide-react";

interface TermsConsentProps {
  onAccept: () => void;
}

export default function TermsConsent({ onAccept }: TermsConsentProps) {
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [acceptedDataUse, setAcceptedDataUse] = useState(false);

  const canProceed = acceptedTerms && acceptedPrivacy && acceptedDataUse;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] flex flex-col">
        <CardHeader className="earth-gradient text-white">
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-6 h-6" />
            Welcome to AgroIntel
          </CardTitle>
          <p className="text-sm opacity-90">First time here? Please review and accept our terms to create your account</p>
        </CardHeader>
        
        <CardContent className="flex-1 p-6 flex flex-col">
          <ScrollArea className="h-[300px] w-full pr-4 flex-shrink-0">
            <div className="space-y-6">
              {/* Terms of Service */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Terms of Service
                </h3>
                <div className="text-sm text-gray-700 space-y-3">
                  <p>
                    <strong>1. Service Description:</strong> AgroIntel provides AI-powered agricultural assistance including crop advisory, pest detection, and expense tracking. Our recommendations are for informational purposes and should not replace professional agricultural consultation.
                  </p>
                  <p>
                    <strong>2. User Responsibilities:</strong> You are responsible for providing accurate information and using our service appropriately. Always verify AI recommendations with local agricultural experts when making important farming decisions.
                  </p>
                  <p>
                    <strong>3. Limitation of Liability:</strong> AgroIntel is not liable for crop losses, financial decisions, or other outcomes based on our AI recommendations. Use this service as a supplementary tool only.
                  </p>
                  <p>
                    <strong>4. Service Availability:</strong> We strive to maintain service availability but cannot guarantee uninterrupted access. Features may be updated or modified without prior notice.
                  </p>
                </div>
              </div>

              {/* Privacy Policy */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Eye className="w-5 h-5" />
                  Privacy Policy
                </h3>
                <div className="text-sm text-gray-700 space-y-3">
                  <p>
                    <strong>Information We Collect:</strong> We collect information you provide including crop types, farm/garden details, images for pest detection, and expense data to provide personalized recommendations.
                  </p>
                  <p>
                    <strong>How We Use Your Data:</strong> Your information is used to generate AI recommendations, improve our service, and provide agricultural insights. We do not sell your personal data to third parties.
                  </p>
                  <p>
                    <strong>Data Storage and Location:</strong> Your data is securely stored and processed using industry-standard security measures on servers located in the United States. By using our service, you consent to the transfer and storage of your personal information in the US. Images uploaded for pest detection are analyzed but not permanently stored.
                  </p>
                  <p>
                    <strong>Cross-Border Data Transfer:</strong> For users in Canada and other jurisdictions, please note that your personal information may be transferred to, stored, and processed in the United States where our service providers are located. The US may have different privacy laws than your home country. We ensure appropriate safeguards are in place to protect your information during such transfers.
                  </p>
                  <p>
                    <strong>Your Rights:</strong> You can request access to, correction of, or deletion of your personal data at any time by contacting our support team. Canadian residents have additional rights under applicable privacy legislation including the right to withdraw consent and file complaints with privacy authorities.
                  </p>
                  <p>
                    <strong>Data Retention:</strong> We retain your personal information only as long as necessary to provide our services and comply with legal obligations. You may request deletion of your data at any time, subject to legal retention requirements.
                  </p>
                </div>
              </div>

              {/* Data Usage Consent */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold">AI & Data Processing</h3>
                <div className="text-sm text-gray-700 space-y-3">
                  <p>
                    <strong>AI Processing:</strong> By using AgroAI, you consent to having your agricultural data processed by AI systems (including OpenAI services) to generate personalized recommendations. These AI services may process your data on servers located in the United States.
                  </p>
                  <p>
                    <strong>Image Analysis:</strong> Photos you upload for pest detection will be analyzed by AI vision models located in the US. Images are processed securely and not stored permanently by our service, though they may be temporarily processed by third-party AI providers.
                  </p>
                  <p>
                    <strong>Data Improvement:</strong> Anonymized usage data may be used to improve our AI models and service quality, helping provide better recommendations for all users. This processing may occur in the United States.
                  </p>
                  <p>
                    <strong>International Data Transfers:</strong> You acknowledge and consent that your personal information, including agricultural data and images, may be transferred to and processed in the United States by us and our service providers, including AI processing services.
                  </p>
                </div>
              </div>
            </div>
          </ScrollArea>
          
          {/* Consent Checkboxes */}
          <div className="mt-4 space-y-3 flex-shrink-0">
            <div className="flex items-start space-x-3">
              <Checkbox 
                id="terms" 
                checked={acceptedTerms}
                onCheckedChange={(checked) => setAcceptedTerms(checked as boolean)}
              />
              <label htmlFor="terms" className="text-sm text-gray-700 leading-relaxed cursor-pointer">
                I have read and agree to the <strong>Terms of Service</strong>
              </label>
            </div>
            
            <div className="flex items-start space-x-3">
              <Checkbox 
                id="privacy" 
                checked={acceptedPrivacy}
                onCheckedChange={(checked) => setAcceptedPrivacy(checked as boolean)}
              />
              <label htmlFor="privacy" className="text-sm text-gray-700 leading-relaxed cursor-pointer">
                I have read and agree to the <strong>Privacy Policy</strong>
              </label>
            </div>
            
            <div className="flex items-start space-x-3">
              <Checkbox 
                id="data" 
                checked={acceptedDataUse}
                onCheckedChange={(checked) => setAcceptedDataUse(checked as boolean)}
              />
              <label htmlFor="data" className="text-sm text-gray-700 leading-relaxed cursor-pointer">
                I consent to <strong>AI processing</strong> of my agricultural data and images, including <strong>transfer to and storage in the United States</strong>, for generating personalized recommendations
              </label>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="mt-4 flex gap-3 flex-shrink-0">
            <Button
              onClick={onAccept}
              disabled={!canProceed}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3"
            >
              {canProceed ? "Accept & Continue" : "Please accept all terms"}
            </Button>
            <Button
              onClick={() => window.location.reload()}
              variant="outline"
              className="px-6 py-3"
            >
              Decline
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}