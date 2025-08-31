const path = require("path");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const CssMinimizerPlugin = require("css-minimizer-webpack-plugin");
const TerserPlugin = require("terser-webpack-plugin");
const CopyPlugin = require("copy-webpack-plugin");
const ThemeWatcher = require("@salla.sa/twilight/watcher.js");

const asset = file => path.resolve("src/assets", file || "");
const public = file => path.resolve("public", file || "");

module.exports = {
        entry: {
                app: [
                        asset("styles/app.scss"),
                        asset("js/wishlist.js"),
                        asset("js/app.js"),
                        asset("js/blog.js"),
                ],
                home: asset("js/home.js"),
                "product-card": asset("js/partials/product-card.js"),
                "main-menu": asset("js/partials/main-menu.js"),
                "wishlist-card": asset("js/partials/wishlist-card.js"),
                checkout: [asset("js/cart.js"), asset("js/thankyou.js")],
                pages: [asset("js/loyalty.js"), asset("js/brands.js")],
                product: [asset("js/product.js"), asset("js/products.js")],
                order: asset("js/order.js"),
                testimonials: asset("js/testimonials.js"),
        },

        output: {
                path: public(),
                clean: true,
                filename: "[name].js",
                chunkFilename: "[name].js",
        },

        stats: {
                modules: false,
                assetsSort: "size",
                assetsSpace: 50,
        },

        module: {
                rules: [
                        {
                                test: /\.js$/,
                                exclude: [/(node_modules)/, asset("js/twilight.js")],
                                use: {
                                        loader: "babel-loader",
                                        options: {
                                                presets: ["@babel/preset-env"],
                                                plugins: [["@babel/plugin-transform-runtime", { regenerator: true }]],
                                        },
                                },
                        },
                        {
                                test: /\.(s(a|c)ss)$/,
                                use: [
                                        MiniCssExtractPlugin.loader,
                                        {
                                                loader: "css-loader",
                                                options: {
                                                        url: false,
                                                        sourceMap: false,
                                                },
                                        },
                                        {
                                                loader: "postcss-loader",
                                                options: {
                                                        postcssOptions: {
                                                                plugins: [require("autoprefixer")],
                                                        },
                                                        sourceMap: false,
                                                },
                                        },
                                        {
                                                loader: "sass-loader",
                                                options: {
                                                        sourceMap: false,
                                                },
                                        },
                                ],
                        },
                ],
        },

        optimization: {
                minimize: true,
                minimizer: [
                        new CssMinimizerPlugin({
                                minimizerOptions: {
                                        preset: [
                                                "default",
                                                {
                                                        discardComments: { removeAll: true },
                                                },
                                        ],
                                },
                        }),
                        new TerserPlugin({
                                terserOptions: {
                                        compress: {
                                                drop_console: true, // يشيل console.log
                                        },
                                        format: {
                                                comments: false, // يشيل التعليقات
                                        },
                                },
                                extractComments: false,
                        }),
                ],
        },

        plugins: [
                new ThemeWatcher(),
                new MiniCssExtractPlugin({
                        filename: "[name].css",
                        chunkFilename: "[id].css",
                }),
                new CopyPlugin({
                        patterns: [{ from: asset("images"), to: public("images") }],
                }),
        ],

        devtool: false,
};
