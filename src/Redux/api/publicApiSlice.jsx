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
    getUsers: builder.query({ query: () => "/users" }),
    getBanners: builder.query({ query: () => "/banners" }),
    getOurValues: builder.query({ query: () => "/our-values" }),
    getWebBanners: builder.query({ query: () => "/web-pages" }),
    getFooter: builder.query({ query: () => "/settings" }),
    getprivacyPolicy: builder.query({ query: () => "/pages/privacy_policy" }),
    getTermsAndConditions: builder.query({
      query: () => "/pages/trems_and_condition",
    }),
    getDisClamer: builder.query({ query: () => "/pages/disclaimer" }),
    getSubscribePrice: builder.query({ query: () => "/subscriptions" }),
    getPage: builder.query({ query: (slug) => `/pages/${slug}` }),
    getAssetClasses: builder.query({ query: () => "/asset-classes" }),
    getCategories: builder.query({ query: () => "/categories" }),
    getStrategies: builder.query({ query: () => "/strategies" }),
    getTypes: builder.query({ query: () => "/types" }),
    getBlog: builder.query({ query: () => "/blogs" }),
    getSponsers: builder.query({ query: () => "/sponsors-list" }),
    getFund: builder.query({ query: () => "/funds" }),
    getHeader: builder.query({ query: () => "/header" }),
    getFundGraphData: builder.query({
      query: (id) => `/funds/${id}/graph-data`,
    }),
    filterFunds: builder.query({
      query: ({ asset_class_id, category_id, type_id, strategy_id }) => ({
        url: "/filter-funds",
        params: { asset_class_id, category_id, type_id, strategy_id },
      }),
    }),
    getBlogDetails: builder.query({ query: (slug) => `/blog-details/${slug}` }),
    getMedia: builder.query({ query: () => "/media" }),
    getatlsection: builder.query({ query: () => "/home-fund-data" }),
    SendMail: builder.mutation({
      query: (data) => ({ url: "/send-email", method: "POST", body: data }),
    }),
    sendOtp: builder.mutation({
      query: (data) => ({
        url: "/signup/send-otp",
        method: "POST",
        body: data,
      }),
    }),
    verifyOtp: builder.mutation({
      query: (data) => ({
        url: "/signup/verify-otp",
        method: "POST",
        body: data,
      }),
    }),
    sendContactForm: builder.mutation({
      query: (data) => ({ url: "/contact-submit", method: "POST", body: data }),
    }),
    SendSubscribe: builder.mutation({
      query: (data) => ({ url: "/add-subscribe", method: "POST", body: data }),
    }),
    getCommentaryPage: builder.query({ query: () => "/commentary-page" }),
    getMemberPage: builder.query({
      query: ({ page = 1, per_page = 9 } = {}) => ({
        url: "/member-directory",
        params: { page, per_page },
      }),
    }),
    getMemberDirectoryById: builder.query({
      query: (id) => `/member-directory/${id}`,
    }),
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
    signup: builder.mutation({
      query: (data) => ({ url: "/signup", method: "POST", body: data }),
    }),
    login: builder.mutation({
      query: (data) => ({ url: "/login", method: "POST", body: data }),
    }),

    // Recovery endpoints use an explicit, short-lived reset_token.
    // Use this only after deploying and testing the token-required backend.
    // Server-side authorization, rate limits and CORS remain mandatory.
    forgotPassword: builder.mutation({
      query: (data) => ({
        url: "/forgot-password",
        method: "POST",
        body: data,
      }),
    }),
    verifyForgotPasswordOtp: builder.mutation({
      query: (data) => ({
        url: "/verify-forgot-password-otp",
        method: "POST",
        body: data,
      }),
    }),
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
  useSignupMutation,
  useLoginMutation,
  useForgotPasswordMutation,
  useVerifyForgotPasswordOtpMutation,
  useResetPasswordMutation,
} = publicApiSlice;
