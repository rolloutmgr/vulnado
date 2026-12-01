$(document).ready(function(){

  // Add JWT to every request
  $.ajaxSetup({ beforeSend: function(xhr) {
    xhr.setRequestHeader('x-auth-token', localStorage.jwt);
  }});

  // Helper Functions
  function setupDeleteCommentHandler() {
    // NOTE: This needs to come first since comments aren't loaded yet.
    $('.delete-comment').click(function(){
      var parent = this.closest(".row");
      var id = $(parent).data("comment_id");

      $.ajax({
        type: "DELETE",
        url: "http://localhost:8080/comments/" + id
      }).done(function(){
        $(parent).remove();
      });
    });
  }

  function fetchComments() {
    $.get("http://localhost:8080/comments", function(data){
      $('#comments-container').html('')
      data.forEach(function(comment){
        var safeId = DOMPurify.sanitize(String(comment.id || ''), {ALLOWED_TAGS: []});
        var safeUsername = DOMPurify.sanitize(String(comment.username || ''), {ALLOWED_TAGS: []});
        var safeCreatedOn = DOMPurify.sanitize(String(comment.created_on || ''), {ALLOWED_TAGS: []});
        var safeBody = DOMPurify.sanitize(String(comment.body || ''), {ALLOWED_TAGS: []});
        var row = $('<div>').addClass('row').data('comment_id', safeId);
        var card = $('<div>').addClass('card');
        var header = $('<div>').addClass('card-header');
        header.append($('<strong>').text(safeUsername));
        header.append(document.createTextNode(' commented at '));
        header.append(document.createTextNode(safeCreatedOn));
        header.append($('<span>').addClass('delete-comment').append($('<img>').attr({src: 'images/trash.png', height: 15})));
        card.append(header);
        card.append($('<div>').addClass('card-body').append($('<p>').addClass('card-text').text(safeBody)));
        row.append($('<div>').addClass('col-sm-12').css('padding', '5px').append(card));
        $('#comments-container').append(row);
      });
      setupDeleteCommentHandler();
    });
  }

  //Event Handlers
  $('#submit-comment').click(function(){
    var comment = $('#new-comment').val();
    var username = localStorage.username;
    $.ajax({
      type: "POST",
      url: "http://localhost:8080/comments",
      data: JSON.stringify({username: username, body: comment}),
      dataType: "json",
      contentType: "application/json",
    }).done(function(){
        $('#new-comment').val('');
        fetchComments();
    });
  });

  $('#signout').click(function(){
    alert("Goodbye!");
    localStorage.jwt = '';
    localStorage.username = '';
    window.location.replace("login.html")
  });

  // Initialize
  if (localStorage.getItem("jwt")){
    fetchComments();
  } else{
    window.location.replace("login.html");
  }
});
