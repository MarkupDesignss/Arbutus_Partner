
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const publicApiSlice = createApi({
  reducerPath: "publicApi",

  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL,
    prepareHeaders: (headers) => {
      headers.set("Accept", "application/json");
      headers.set("Content-Type", "application/json");
      return headers;
    },
  }),

  endpoints: (builder) => ({
    // GET USERS
    getUsers: builder.query({
      query: () => "/users",
    }),

    // GET BANNERS
    getBanners: builder.query({
      query: () => "/banners",
    }),

    // GET OUR VALUES
    getOurValues: builder.query({
      query: () => "/our-values",
    }),

    // GET WEB BANNERS
    getWebBanners: builder.query({
      query: () => "/web-pages",
    }),

    // GET FOOTER
    getFooter: builder.query({
      query: () => "/settings",
    }),

    // GET PRIVACY POLICY
    getprivacyPolicy: builder.query({
      query: () => "/pages/privacy_policy",
    }),

    // GET TERMS AND CONDITIONS
    getTermsAndConditions: builder.query({
      query: () => "/pages/trems_and_condition",
    }),

    getDisClamer: builder.query({
      query: () => "/pages/disclaimer",
    }),

    // GET SUBSCRIBE PRICE
    getSubscribePrice: builder.query({
      query: () => "/subscriptions",
    }),

    // GET PAGE BY SLUG
    getPage: builder.query({
      query: (slug) => `/pages/${slug}`,
    }),

    // GET ASSET CLASSES
    getAssetClasses: builder.query({
      query: () => "/asset-classes",
    }),

    // GET CATEGORIES
    getCategories: builder.query({
      query: () => "/categories",
    }),

    // GET STRATEGIES
    getStrategies: builder.query({
      query: () => "/strategies",
    }),

    // GET TYPES
    getTypes: builder.query({
      query: () => "/types",
    }),

    // GET BLOGS
    getBlog: builder.query({
      query: () => "/blogs",
    }),

    // GET SPONSORS
    getSponsers: builder.query({
      query: () => "/sponsors-list",
    }),

    // GET FUNDS
    getFund: builder.query({
      query: () => "/funds",
    }),

    // GET HEADER
    getHeader: builder.query({
      query: () => "/header",
    }),

    // GET FUND GRAPH DATA
    getFundGraphData: builder.query({
      query: (id) => `/funds/${id}/graph-data`,
    }),

    // FILTER FUNDS
    filterFunds: builder.query({
      query: ({
        asset_class_id,
        category_id,
        type_id,
        strategy_id,
      }) => ({
        url: "/filter-funds",
        params: {
          asset_class_id,
          category_id,
          type_id,
          strategy_id,
        },
      }),
    }),

    // GET BLOG DETAILS
    getBlogDetails: builder.query({
      query: (slug) => `/blog-details/${slug}`,
    }),

    // GET MEDIA
    getMedia: builder.query({
      query: () => "/media",
    }),

    // GET ATL SECTION
    getatlsection: builder.query({
      query: () => "/home-fund-data",
    }),

    // SEND MAIL
    SendMail: builder.mutation({
      query: (data) => ({
        url: "/send-email",
        method: "POST",
        body: data,
      }),
    }),

    // SEND MAIL OTP
    sendOtp: builder.mutation({
      query: (data) => ({
        url: "/signup/send-otp",
        method: "POST",
        body: data,
      }),
    }),

    // VERIFY MAIL OTP
    verifyOtp: builder.mutation({
      query: (data) => ({
        url: "/signup/verify-otp",
        method: "POST",
        body: data,
      }),
    }),

    // SEND CONTACT FORM
    sendContactForm: builder.mutation({
      query: (data) => ({
        url: "/contact-submit",
        method: "POST",
        body: data,
      }),
    }),

    // SEND SUBSCRIBE
    SendSubscribe: builder.mutation({
      query: (data) => ({
        url: "/add-subscribe",
        method: "POST",
        body: data,
      }),
    }),

    // GET COMMENTARY PAGE
    getCommentaryPage: builder.query({
      query: () => "/commentary-page",
    }),

    // GET MEMBER PAGE - PAGINATION
    getMemberPage: builder.query({
      query: ({ page = 1, per_page = 9 } = {}) => ({
        url: "/member-directory",
        params: {
          page,
          per_page,
        },
      }),
    }),

    // GET MEMBER DIRECTORY BY ID
    getMemberDirectoryById: builder.query({
      query: (id) => `/member-directory/${id}`,
    }),

    // GET INSIGHT REPORTS
    getInsightReports: builder.query({
      query: (params = {}) => ({
        url: "/insight-reports",
        params: {
          topic: params.topic || undefined,
          search: params.search || undefined,
          page: params.page || 1,
          per_page: params.per_page || 9,
        },
      }),
    }),

    // =====================================
    // AUTHENTICATION APIS
    // =====================================

    // SIGNUP API
    signup: builder.mutation({
      query: (data) => ({
        url: "/signup",
        method: "POST",
        body: data,
      }),
    }),

    // LOGIN API
    login: builder.mutation({
      query: (data) => ({
        url: "/login",
        method: "POST",
        body: data,
      }),
    }),

    // FORGOT PASSWORD API
    forgotPassword: builder.mutation({
      query: (data) => ({
        url: "/forgot-password",
        method: "POST",
        body: data,
      }),
    }),

    // VERIFY FORGOT PASSWORD OTP API
    verifyForgotPasswordOtp: builder.mutation({
      query: (data) => ({
        url: "/verify-forgot-password-otp",
        method: "POST",
        body: data,
      }),
    }),

    // RESET PASSWORD API
    resetPassword: builder.mutation({
      query: (data) => ({
        url: "/reset-password",
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const {
  useGetUsersQuery,
  useSendMailMutation,
  useGetBannersQuery,
  useGetOurValuesQuery,
  useGetWebBannersQuery,
  useGetFooterQuery,
  useGetprivacyPolicyQuery,
  useGetTermsAndConditionsQuery,
  useGetSubscribePriceQuery,
  useGetAssetClassesQuery,
  useGetCategoriesQuery,
  useGetStrategiesQuery,
  useGetTypesQuery,
  useGetBlogQuery,
  useGetSponsersQuery,
  useGetFundGraphDataQuery,
  useGetFundQuery,
  useFilterFundsQuery,
  useSendContactFormMutation,
  useSendSubscribeMutation,
  useSendOtpMutation,
  useVerifyOtpMutation,
  useGetHeaderQuery,
  useGetPageQuery,
  useGetMediaQuery,
  useGetatlsectionQuery,
  useGetCommentaryPageQuery,
  useGetMemberPageQuery,
  useGetMemberDirectoryByIdQuery,
  useGetInsightReportsQuery,
  useGetDisClamerQuery,

  // AUTHENTICATION HOOKS
  useSignupMutation,
  useLoginMutation,
  useForgotPasswordMutation,
  useVerifyForgotPasswordOtpMutation,
  useResetPasswordMutation,

} = publicApiSlice;
