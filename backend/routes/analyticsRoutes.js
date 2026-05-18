const express = require("express");
const router = express.Router();

const Request = require("../models/Request");
const Donor = require("../models/Donor");

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const getMonthLabel = (year, month) => `${MONTH_NAMES[month - 1]} ${year}`;

router.get("/", async (req, res) => {
  try {
    const now = new Date();
    const sixtyDaysAgo = new Date(now);
    sixtyDaysAgo.setDate(now.getDate() - 60);
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(now.getDate() - 30);

    const startOfSixMonths = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      totalRequests,
      totalDonors,
      activeDonors,
      requestsByGroup,
      donorsByGroup,
      cityDemand,
      monthlyRequestTrend,
      trendBuckets,
    ] = await Promise.all([
      Request.countDocuments(),
      Donor.countDocuments(),
      Donor.countDocuments({ availability: "Available" }),
      Request.aggregate([
        {
          $group: {
            _id: { $toUpper: "$bloodGroup" },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),
      Donor.aggregate([
        {
          $group: {
            _id: { bloodGroup: { $toUpper: "$bloodGroup" }, availability: "$availability" },
            count: { $sum: 1 },
          },
        },
      ]),
      Request.aggregate([
        {
          $group: {
            _id: { city: { $toUpper: "$city" }, urgency: "$urgencyLevel" },
            count: { $sum: 1 },
          },
        },
        {
          $group: {
            _id: "$_id.city",
            total: { $sum: "$count" },
            urgent: {
              $sum: {
                $cond: [
                  { $in: ["$_id.urgency", ["Critical", "High"]] },
                  "$count",
                  0,
                ],
              },
            },
          },
        },
        { $sort: { total: -1, urgent: -1 } },
        { $limit: 5 },
      ]),
      Request.aggregate([
        {
          $match: { createdAt: { $gte: startOfSixMonths } },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
      Request.aggregate([
        {
          $match: { createdAt: { $gte: sixtyDaysAgo } },
        },
        {
          $project: {
            bloodGroup: { $toUpper: "$bloodGroup" },
            period: {
              $cond: [
                { $lte: ["$createdAt", thirtyDaysAgo] },
                "previous",
                "recent",
              ],
            },
          },
        },
        {
          $group: {
            _id: { bloodGroup: "$bloodGroup", period: "$period" },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const requestsByBloodGroup = requestsByGroup.map((item) => ({
      bloodGroup: item._id,
      count: item.count,
    }));

    const donorAvailabilityByGroup = donorsByGroup.reduce((acc, item) => {
      const group = item._id.bloodGroup;
      const available = item._id.availability === "Available" ? item.count : 0;
      const unavailable = item._id.availability === "Unavailable" ? item.count : 0;

      if (!acc[group]) {
        acc[group] = { bloodGroup: group, available: 0, unavailable: 0 };
      }
      acc[group].available += available;
      acc[group].unavailable += unavailable;
      return acc;
    }, {});

    const donorAvailabilityList = Object.values(donorAvailabilityByGroup).sort(
      (a, b) => a.available - b.available
    );

    const requestMap = requestsByBloodGroup.reduce((map, item) => {
      map[item.bloodGroup] = item.count;
      return map;
    }, {});

    const availabilityMap = Object.values(donorAvailabilityByGroup).reduce((map, item) => {
      map[item.bloodGroup] = item.available;
      return map;
    }, {});

    const shortageRisks = Object.keys({ ...requestMap, ...availabilityMap }).map((bloodGroup) => {
      const requestCount = requestMap[bloodGroup] || 0;
      const availableCount = availabilityMap[bloodGroup] || 0;
      return {
        bloodGroup,
        requestCount,
        availableCount,
        riskScore: availableCount === 0 ? requestCount * 12 : requestCount / availableCount,
      };
    });

    const sortedShortageRisks = shortageRisks.sort((a, b) => b.riskScore - a.riskScore);
    const predictedGroups = sortedShortageRisks
      .slice(0, 4)
      .map((item) => ({
        bloodGroup: item.bloodGroup,
        requestCount: item.requestCount,
        availableCount: item.availableCount,
        shortageRisk: item.riskScore.toFixed(1),
      }));

    const leastAvailableBloodGroup = donorAvailabilityList.length
      ? donorAvailabilityList[0].bloodGroup
      : "N/A";

    const mostRequestedBloodGroup = requestsByBloodGroup.length
      ? requestsByBloodGroup[0].bloodGroup
      : "N/A";

    const criticalShortageAreas = cityDemand.map((city) => ({
      city: city._id,
      demand: city.total,
      urgent: city.urgent,
    }));

    const monthlyTrendMap = monthlyRequestTrend.reduce((map, item) => {
      const { year, month } = item._id;
      map[`${year}-${month}`] = item.count;
      return map;
    }, {});

    const monthlyRequestData = Array.from({ length: 6 }).map((_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      const key = `${date.getFullYear()}-${date.getMonth() + 1}`;
      return {
        month: getMonthLabel(date.getFullYear(), date.getMonth() + 1),
        requests: monthlyTrendMap[key] || 0,
      };
    });

    res.json({
      success: true,
      data: {
        totalRequests,
        totalDonors,
        activeDonors,
        requestsByBloodGroup,
        donorAvailabilityByGroup: Object.values(donorAvailabilityByGroup),
        cityDemand: criticalShortageAreas,
        monthlyRequestTrend: monthlyRequestData,
        mostRequestedBloodGroup,
        leastAvailableBloodGroup,
        criticalShortageAreas,
        predictedGroups,
      },
    });
  } catch (error) {
    console.error("Analytics error:", error.message);
    res.status(500).json({ success: false, message: "Unable to compute analytics." });
  }
});

module.exports = router;
