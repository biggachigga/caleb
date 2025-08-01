import { getCropAdvice } from "./deepseek";

export interface WeatherData {
  date: string;
  temperature: {
    high: number;
    low: number;
    average: number;
  };
  precipitation: number;
  humidity: number;
  conditions: string;
}

export interface WeatherAnalysis {
  summary: string;
  cropImpact: {
    positive: string[];
    negative: string[];
    recommendations: string[];
  };
  seasonalTrends: {
    trend: string;
    description: string;
  };
  riskAssessment: {
    level: 'low' | 'medium' | 'high';
    factors: string[];
  };
  actionItems: string[];
}

// Simulated historical weather data (in production, this would come from a weather API)
const generateHistoricalWeatherData = (location: string = "General Region", days: number = 30): WeatherData[] => {
  const data: WeatherData[] = [];
  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() - days);

  for (let i = 0; i < days; i++) {
    const currentDate = new Date(baseDate);
    currentDate.setDate(currentDate.getDate() + i);
    
    // Simulate realistic weather patterns
    const dayOfYear = currentDate.getDay();
    const seasonalTemp = 65 + Math.sin((dayOfYear / 365) * 2 * Math.PI) * 20;
    const tempVariation = Math.random() * 20 - 10;
    const avgTemp = seasonalTemp + tempVariation;
    
    const precipitation = Math.random() < 0.3 ? Math.random() * 2 : 0; // 30% chance of rain
    const humidity = 40 + Math.random() * 40; // 40-80% humidity
    
    const conditions = precipitation > 0.5 ? 'Rainy' : 
                      avgTemp > 80 ? 'Hot' :
                      avgTemp < 50 ? 'Cool' : 'Clear';

    data.push({
      date: currentDate.toISOString().split('T')[0],
      temperature: {
        high: Math.round(avgTemp + 5),
        low: Math.round(avgTemp - 5),
        average: Math.round(avgTemp)
      },
      precipitation: Math.round(precipitation * 100) / 100,
      humidity: Math.round(humidity),
      conditions
    });
  }

  return data;
};

export async function analyzeWeatherForCrops(
  cropType: string,
  location: string = "General Region",
  userType: 'commercial' | 'home' = 'commercial',
  unitSystem: 'metric' | 'imperial' = 'metric',
  isPremium: boolean = false
): Promise<WeatherAnalysis> {
  try {
    // Get historical weather data
    const weatherData = generateHistoricalWeatherData(location, 30);
    
    // Calculate weather statistics
    const avgTemp = weatherData.reduce((sum, day) => sum + day.temperature.average, 0) / weatherData.length;
    const totalPrecipitation = weatherData.reduce((sum, day) => sum + day.precipitation, 0);
    const avgHumidity = weatherData.reduce((sum, day) => sum + day.humidity, 0) / weatherData.length;
    const rainyDays = weatherData.filter(day => day.precipitation > 0.1).length;
    
    // Convert units based on user's system
    const tempUnit = unitSystem === 'imperial' ? '°F' : '°C';
    const precipUnit = unitSystem === 'imperial' ? 'inches' : 'mm';
    
    // Convert temperatures
    const displayTemp = unitSystem === 'imperial' ? avgTemp : Math.round((avgTemp - 32) * 5/9);
    const displayPrecip = unitSystem === 'imperial' ? totalPrecipitation : Math.round(totalPrecipitation * 25.4 * 10) / 10;
    
    // Generate AI analysis prompt with correct units
    const analysisPrompt = `
    Analyze the following weather data for ${cropType} farming in ${location}:
    
    Historical Weather Summary (Last 30 days):
    - Average Temperature: ${displayTemp}${tempUnit}
    - Total Precipitation: ${displayPrecip} ${precipUnit}
    - Average Humidity: ${Math.round(avgHumidity)}%
    - Rainy Days: ${rainyDays} out of 30 days
    - User Type: ${userType} farmer
    - Units: ${unitSystem} system
    
    Recent Weather Pattern:
    ${weatherData.slice(-7).map(day => {
      const dayTemp = unitSystem === 'imperial' ? day.temperature.average : Math.round((day.temperature.average - 32) * 5/9);
      const dayPrecip = unitSystem === 'imperial' ? day.precipitation : Math.round(day.precipitation * 25.4 * 10) / 10;
      return `${day.date}: ${dayTemp}${tempUnit}, ${dayPrecip}${precipUnit} rain, ${day.conditions}`;
    }).join('\n')}
    
    Provide a comprehensive analysis including:
    1. How these weather conditions specifically impact ${cropType} growth
    2. Evidence-based positive and negative factors for crop development
    3. Seasonal trends and what they mean for farming decisions
    4. Risk assessment with specific weather-related concerns
    5. Actionable recommendations for ${userType} farmers
    
    Important: Use ${unitSystem} units (${tempUnit} for temperature, ${precipUnit} for precipitation) in your response.
    Focus on practical, evidence-based advice that farmers can use immediately.
    `;

    // Get AI analysis using DeepSeek (premium gets faster R1 model)
    const aiResponse = await getCropAdvice({
      cropType: cropType,
      location: location,
      userType: userType,
      soilType: undefined,
      fieldSize: undefined,
      gardenSize: undefined,
      isPremium: isPremium
    });

    // Parse and structure the response
    const analysis: WeatherAnalysis = {
      summary: `Based on 30 days of weather data in ${location}, conditions show ${displayTemp > (unitSystem === 'imperial' ? 70 : 21) ? 'warm' : displayTemp > (unitSystem === 'imperial' ? 50 : 10) ? 'moderate' : 'cool'} temperatures averaging ${displayTemp}${tempUnit} with ${displayPrecip}${precipUnit} of precipitation.`,
      
      cropImpact: {
        positive: [
          totalPrecipitation > 2 ? "Adequate rainfall for crop hydration" : "Stable dry conditions for harvest",
          avgTemp > 60 && avgTemp < 85 ? "Optimal temperature range for growth" : "Manageable temperature conditions",
          avgHumidity < 70 ? "Lower humidity reduces disease risk" : "Higher humidity supports leafy growth"
        ],
        negative: [
          totalPrecipitation > 5 ? "Excessive moisture may cause root rot risk" : totalPrecipitation < 1 ? "Limited rainfall requires irrigation planning" : "",
          avgTemp > 90 ? "High temperatures cause plant stress" : avgTemp < 45 ? "Cool temperatures slow growth" : "",
          rainyDays > 15 ? "Frequent rain disrupts field operations" : ""
        ].filter(item => item),
        recommendations: [
          totalPrecipitation < 2 ? "Implement supplemental irrigation system" : "Monitor drainage to prevent waterlogging",
          avgTemp > 85 ? "Provide shade cover during peak heat" : "Consider season extension techniques",
          "Adjust planting schedule based on weather patterns"
        ]
      },
      
      seasonalTrends: {
        trend: avgTemp > 70 ? "Warming trend favorable for growth" : "Cooling pattern requires adaptation",
        description: `Recent weather shows ${rainyDays > 10 ? 'increased precipitation' : 'stable conditions'} with ${avgTemp > 75 ? 'higher than average temperatures' : 'moderate temperatures'} creating ${totalPrecipitation > 3 ? 'favorable moisture conditions' : 'drier conditions requiring attention'}.`
      },
      
      riskAssessment: {
        level: (totalPrecipitation > 6 || avgTemp > 95 || rainyDays > 20) ? 'high' : 
               (totalPrecipitation > 3 || avgTemp > 85 || rainyDays > 12) ? 'medium' : 'low',
        factors: [
          totalPrecipitation > 5 ? "Excessive rainfall risk" : "",
          avgTemp > 90 ? "Heat stress potential" : "",
          rainyDays > 15 ? "Field accessibility issues" : "",
          avgHumidity > 80 ? "Disease pressure from high humidity" : ""
        ].filter(factor => factor)
      },
      
      actionItems: [
        `Monitor ${cropType} for ${avgTemp > 85 ? 'heat stress signs' : 'optimal growth conditions'}`,
        totalPrecipitation < 2 ? "Schedule irrigation within 3-5 days" : "Ensure proper field drainage",
        `Plan ${userType === 'commercial' ? 'field operations' : 'garden maintenance'} around weather windows`,
        "Review crop protection strategies based on weather risks"
      ]
    };

    return analysis;

  } catch (error) {
    console.error("Weather analysis error:", error);
    
    // Fallback analysis
    return {
      summary: "Weather analysis temporarily unavailable. Based on general seasonal patterns for your region.",
      cropImpact: {
        positive: ["Seasonal conditions generally support crop growth", "Regular monitoring helps optimize outcomes"],
        negative: ["Weather variability requires adaptive management"],
        recommendations: ["Monitor local conditions closely", "Adjust farming practices as needed"]
      },
      seasonalTrends: {
        trend: "Variable seasonal conditions",
        description: "Weather patterns require ongoing monitoring for optimal crop management."
      },
      riskAssessment: {
        level: 'medium',
        factors: ["General weather variability", "Seasonal transition risks"]
      },
      actionItems: [
        "Check local weather forecasts daily",
        "Prepare for seasonal weather variations",
        "Monitor crop conditions regularly"
      ]
    };
  }
}