// Copyright (C) 2012-present, The Authors. This program is free software: you can redistribute it and/or  modify it under the terms of the GNU Affero General Public License, version 3, as published by the Free Software Foundation. This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the GNU Affero General Public License for more details. You should have received a copy of the GNU Affero General Public License along with this program.  If not, see <http://www.gnu.org/licenses/>.

var $ = require("jquery");

// bootstrap initial bulk ajax call.
// we don't have promises until main bundle loads, so this is going to be crappy.
var p = window.preload;

// Null is a completed response (for example, a voter with no statements left).
// Distinguish it from a response that has not arrived yet.
function hasPreload(field) {
  return Object.prototype.hasOwnProperty.call(p, field);
}

// participationInit may return the server cache envelope; polling returns the
// math record directly. Give consumers the same shape in either case.
function unwrapMath(data) {
  return data && data.asPOJO ? data.asPOJO : data;
}

function makeListener(dfd, transform) {
  return function (err, data) {
    if (err) {
      dfd.reject();
    } else {
      dfd.resolve(transform ? transform(data) : data);
    }
  };
}

var firstCommentPromise = hasPreload("firstComment")
  ? $.Deferred().resolve(p.firstComment)
  : (function () {
      var dfd = $.Deferred();
      p.firstCommentListener = makeListener(dfd);
      return dfd.promise();
    })();

var firstConvPromise = p.firstConv
  ? $.Deferred().resolve(p.firstConv)
  : (function () {
      var dfd = $.Deferred();
      p.firstConvListener = makeListener(dfd);
      return dfd.promise();
    })();

var firstUserPromise = hasPreload("firstUser")
  ? $.Deferred().resolve(p.firstUser)
  : (function () {
      var dfd = $.Deferred();
      p.firstUserListener = makeListener(dfd);
      return dfd.promise();
    })();

var firstPtptPromise = hasPreload("firstPtpt")
  ? $.Deferred().resolve(p.firstPtpt)
  : (function () {
      var dfd = $.Deferred();
      p.firstPtptListener = makeListener(dfd);
      return dfd.promise();
    })();

var firstVotesByMePromise = p.firstVotesByMe
  ? $.Deferred().resolve(p.firstVotesByMe)
  : (function () {
      var dfd = $.Deferred();
      p.firstVotesByMeListener = makeListener(dfd);
      return dfd.promise();
    })();

var firstMathPromise = hasPreload("firstMath")
  ? $.Deferred().resolve(unwrapMath(p.firstMath))
  : (function () {
      var dfd = $.Deferred();
      p.firstMathListener = makeListener(dfd, unwrapMath);
      return dfd.promise();
    })();

var firstFamousPromise = p.firstFamous
  ? $.Deferred().resolve(p.firstFamous)
  : (function () {
      var dfd = $.Deferred();
      p.firstFamousListener = makeListener(dfd);
      return dfd.promise();
    })();

var acceptLanguagePromise = p.acceptLanguage
  ? $.Deferred().resolve(p.acceptLanguage)
  : (function () {
      var dfd = $.Deferred();
      p.acceptLanguageListener = makeListener(dfd);
      return dfd.promise();
    })();

module.exports = {
  firstCommentPromise: firstCommentPromise,
  firstConvPromise: firstConvPromise,
  firstUserPromise: firstUserPromise,
  firstPtptPromise: firstPtptPromise,
  firstVotesByMePromise: firstVotesByMePromise,
  firstMathPromise: firstMathPromise,
  firstFamousPromise: firstFamousPromise,
  acceptLanguagePromise: acceptLanguagePromise
};
