import { NextRequest } from "next/server";
import { connectDB } from "@/lib/mongodb";
import ActivityLog from "@/models/ActivityLog";
import Banner from "@/models/Banner";
import Blog from "@/models/Blog";
import Enquiry from "@/models/Enquiry";
import Media from "@/models/Media";
import Page from "@/models/Page";
import PageView from "@/models/PageView";
import Product from "@/models/Product";
import Service from "@/models/Service";
import Testimonial from "@/models/Testimonial";
import User from "@/models/User";
import { requireAdminApi } from "@/lib/auth";
import { handleApiError, ok } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdminApi(request, "viewer");
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();

    const now = new Date();
    const fourteenDaysAgo = new Date(now);
    fourteenDaysAgo.setDate(now.getDate() - 13);
    fourteenDaysAgo.setHours(0, 0, 0, 0);

    const [
      totalPages,
      publishedPages,
      totalProducts,
      publishedProducts,
      totalServices,
      totalBlogs,
      publishedBlogs,
      totalBanners,
      totalTestimonials,
      totalUsers,
      totalEnquiries,
      newEnquiries,
      totalMedia,
      totalPageViews,
      uniqueVisitorsAgg,
      recentEnquiries,
      recentActivities,
      enquiryTrendAgg,
      pageViewTrendAgg,
      enquiryStatusAgg,
    ] = await Promise.all([
      Page.countDocuments(),
      Page.countDocuments({ status: "published" }),
      Product.countDocuments(),
      Product.countDocuments({ status: "published" }),
      Service.countDocuments(),
      Blog.countDocuments(),
      Blog.countDocuments({ status: "published" }),
      Banner.countDocuments({ isActive: true }),
      Testimonial.countDocuments({ isActive: true }),
      User.countDocuments(),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: "new" }),
      Media.countDocuments(),
      PageView.countDocuments(),
      PageView.aggregate([
        { $group: { _id: "$visitorHash" } },
        { $count: "count" },
      ]),
      Enquiry.find().sort({ createdAt: -1 }).limit(6).lean(),
      ActivityLog.find().sort({ createdAt: -1 }).limit(10).lean(),
      Enquiry.aggregate([
        { $match: { createdAt: { $gte: fourteenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      PageView.aggregate([
        { $match: { createdAt: { $gte: fourteenDaysAgo } } },
        {
          $group: {
            _id: "$day",
            views: { $sum: 1 },
            visitors: { $addToSet: "$visitorHash" },
          },
        },
        {
          $project: {
            _id: 1,
            views: 1,
            visitors: { $size: "$visitors" },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Enquiry.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
    ]);

    const enquiryMap = new Map<string, number>(
      enquiryTrendAgg.map((r: { _id: string; count: number }) => [r._id, r.count])
    );
    const pvMap = new Map<string, { views: number; visitors: number }>(
      pageViewTrendAgg.map((r: { _id: string; views: number; visitors: number }) => [
        r._id,
        { views: r.views, visitors: r.visitors },
      ])
    );

    const chartData = [];
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
      });
      const pv = pvMap.get(key) || { views: 0, visitors: 0 };
      chartData.push({
        date: label,
        isoDate: key,
        views: pv.views,
        visitors: pv.visitors,
        enquiries: enquiryMap.get(key) || 0,
      });
    }

    const statusBreakdown = ["new", "in_progress", "resolved", "closed"].map(
      (status) => {
        const hit = enquiryStatusAgg.find(
          (r: { _id: string; count: number }) => r._id === status
        );
        return { status, count: hit?.count || 0 };
      }
    );

    return ok(
      {
        stats: {
          totalVisitors: uniqueVisitorsAgg[0]?.count || 0,
          totalPageViews,
          totalEnquiries,
          newEnquiries,
          totalUsers,
          totalPages,
          publishedPages,
          totalProducts,
          publishedProducts,
          totalServices,
          totalBlogs,
          publishedBlogs,
          totalBanners,
          totalTestimonials,
          totalMedia,
        },
        chartData,
        statusBreakdown,
        recentEnquiries,
        recentActivities,
      },
      undefined,
      200,
      undefined,
      { "Cache-Control": "no-store" }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
