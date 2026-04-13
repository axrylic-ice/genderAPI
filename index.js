import express from "express";
import axios from "axios";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3000;

// Requirement: CORS header Access-Control-Allow-Origin: *
app.use(cors());

app.get("/api/classify", async (req, res) => {
  const { name } = req.query;

  // 1. Input Validation: Missing or empty name (400)
  if (name === undefined || name === "") {
    return res.status(400).json({
      status: "error",
      message: "Missing or empty name",
    });
  }

  // 2. Input Validation: Non-string name (422)
  if (typeof name !== "string") {
    return res.status(422).json({
      status: "error",
      message: "Non-string name provided",
    });
  }

  try {
    // 3. External API Integration
    const genderizeUrl = `https://api.genderize.io/?name=${encodeURIComponent(name)}`;
    const response = await axios.get(genderizeUrl);

    const { gender, probability, count } = response.data;

    // 4. Genderize Edge Cases: gender null or count 0
    if (gender === null || count === 0) {
      return res.status(200).json({
        status: "error",
        message: "No prediction available for the provided name",
      });
    }

    // 5. Confidence Logic
    const isConfident = probability >= 0.7 && count >= 100;

    // 6. Success Response Format
    return res.status(200).json({
      status: "success",
      data: {
        name: name,
        gender: gender,
        probability: probability,
        sample_size: count, // Renamed from 'count'
        is_confident: isConfident,
        processed_at: new Date().toISOString(), // UTC ISO 8601
      },
    });

  } catch (error) {
    // 7. Error Handling (500/502)
    return res.status(502).json({
      status: "error",
      message: "External API communication failed",
    });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
